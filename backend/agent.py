import os
import time
import json
import datetime
import threading
import uuid
from dotenv import load_dotenv
from caspian_sdk import CommClient
from sqlalchemy.orm import Session

# Load environment variables
load_dotenv()

from backend.database.connection import SessionLocal, Base, engine
from backend.models.db_models import (
    Conversation, Message, Lead, Appointment, 
    PromptStudioSetting, TimelineEvent, Notification
)
from backend.services.memory_service import (
    get_short_term_memory, get_long_term_memory, 
    save_long_term_fact, get_conversation_summary, 
    update_conversation_summary
)
from backend.services.gemini_service import (
    run_intent_router, generate_candidate_response, 
    run_supervisor, run_lead_extractor, 
    run_appointment_extractor, generate_suggested_replies
)
from backend.utils.logger import setup_logger

logger = setup_logger("caspian_agent")

# Global stop flag for agent thread if needed for restarts
agent_running = False
client_instance = None

def get_db_context():
    """Context manager for DB session helper."""
    db = SessionLocal()
    try:
        return db
    except Exception as e:
        logger.error(f"Error creating DB session: {e}")
        raise e

def on_message_received(message):
    """Unified single on_message handler for Caspian SDK."""
    logger.info(f"Incoming message received on channel '{message.channel}' from '{message.sender}' (ID: {message.id})")
    
    db = get_db_context()
    try:
        # 1. Load active Prompt Studio settings
        settings = db.query(PromptStudioSetting).first()
        if not settings:
            logger.warning("Prompt Settings not found. Seeding database first...")
            from backend.database.seed import seed_db
            seed_db()
            settings = db.query(PromptStudioSetting).first()

        # 2. Check/Create Conversation record
        conv = db.query(Conversation).filter(Conversation.id == message.conversation_id).first()
        is_new_conv = False
        if not conv:
            is_new_conv = True
            logger.info(f"New conversation detected. Creating Conversation ID: {message.conversation_id}")
            conv = Conversation(
                id=message.conversation_id,
                connection_id=message.connection_id,
                customer_id=message.customer_id or f"cust_{uuid.uuid4().hex[:8]}",
                channel=message.channel,
                active_persona=settings.active_persona,
                current_agent="Intent Router",
                human_escalated=False
            )
            db.add(conv)
            db.commit()
            db.refresh(conv)
            
            # Log channel switch / initiation timeline event
            event = TimelineEvent(
                conversation_id=conv.id,
                customer_id=conv.customer_id,
                event_type="channel_switch",
                details=f"Conversation initiated via {message.channel.upper()} channel."
            )
            db.add(event)
            db.commit()

        # Extract sender name/details
        sender_name = "Customer"
        sender_address = ""
        if message.sender:
            sender_name = message.sender.get("display_name", message.sender.get("name", "Customer"))
            sender_address = message.sender.get("address", message.sender.get("username", ""))

        # 3. Save incoming customer message
        db_msg = Message(
            id=message.id,
            conversation_id=message.conversation_id,
            sender_type="user",
            sender_name=sender_name,
            sender_address=sender_address,
            text=message.text or "",
            html=message.html,
            is_supervised=False,
            created_at=datetime.datetime.utcnow()
        )
        db.add(db_msg)
        db.commit()
        
        # Log timeline event for received message
        msg_event = TimelineEvent(
            conversation_id=conv.id,
            customer_id=conv.customer_id,
            event_type="message",
            details=f"Customer sent message on {message.channel}: '{message.text[:60]}...'"
        )
        db.add(msg_event)
        db.commit()

        # Simple keyword checks to trigger immediate human escalation
        lowered_text = (message.text or "").lower()
        keyword_escalate = False
        if any(keyword in lowered_text for keyword in ["human", "talk to agent", "agent", "representative", "real person", "help"]):
            keyword_escalate = True
            logger.info("Human escalation keyword detected in customer message.")

        # 4. Check if Human Escalated (Override Mode) is active
        if conv.human_escalated or keyword_escalate:
            if keyword_escalate and not conv.human_escalated:
                conv.human_escalated = True
                conv.escalation_reason = "Customer requested human representative."
                db.commit()
                # Create timeline event
                esc_event = TimelineEvent(
                    conversation_id=conv.id,
                    customer_id=conv.customer_id,
                    event_type="escalation",
                    details="AI escalated conversation. Reason: Customer requested human agent."
                )
                db.add(esc_event)
                # Create Notification
                notif = Notification(
                    type="escalation",
                    title="Human Escalation Requested",
                    body=f"Customer in conversation {conv.id} requested a human representative."
                )
                db.add(notif)
                db.commit()
            
            logger.info(f"Conversation {conv.id} is in Human Escalation Mode. Generating suggested replies...")
            # Generate suggested replies for human agent
            history = get_short_term_memory(db, conv.id)
            suggestions = generate_suggested_replies(message.text, history)
            db_msg.suggested_replies = json.dumps(suggestions)
            db.commit()
            
            # Send standard response to user if keyword triggered just now
            if keyword_escalate:
                escalate_text = "I have queued your request for a human support representative. One of our team members will be with you shortly."
                message.reply(escalate_text)
                
                # Save outgoing notification/reply
                db_reply = Message(
                    id=f"ai_reply_{uuid.uuid4().hex[:8]}",
                    conversation_id=conv.id,
                    sender_type="ai",
                    sender_name="System",
                    text=escalate_text,
                    confidence_score=100.0,
                    is_supervised=True,
                    agent_type="System",
                    created_at=datetime.datetime.utcnow()
                )
                db.add(db_reply)
                db.commit()
            return

        # 5. Execute Multi-Agent Flow
        start_time = time.time()
        
        # Get memories
        history = get_short_term_memory(db, conv.id)
        long_term = get_long_term_memory(db, conv.customer_id)
        
        # Update current agent status to Intent Router
        conv.current_agent = "Intent Router"
        db.commit()
        
        # Route Intent
        intent = run_intent_router(message.text, history, long_term)
        logger.info(f"Routed message intent: {intent}")
        conv.current_agent = f"{intent} Agent"
        db.commit()
        
        # Generate Candidate Response (handles RAG search internally for Support intent)
        candidate, citations = generate_candidate_response(db, intent, message.text, history, long_term, settings)
        
        # Run Supervisor checks
        conv.current_agent = "Supervisor Agent"
        db.commit()
        
        supervisor_check = run_supervisor(message.text, candidate)
        confidence = supervisor_check.get("confidence_score", 90)
        is_safe = supervisor_check.get("is_safe", True)
        is_relevant = supervisor_check.get("is_relevant", True)
        
        response_time_ms = int((time.time() - start_time) * 1000)
        
        # Estimate tokens (Rough calculation for display purposes: 1 word ~ 1.3 tokens)
        words_in = len((message.text or "").split())
        words_out = len(candidate.split())
        input_tokens = int(words_in * 1.3) + 200  # add prompt overhead
        output_tokens = int(words_out * 1.3)
        # Cost mapping ($0.075/1M in, $0.30/1M out)
        estimated_cost = (input_tokens * 0.075 / 1000000) + (output_tokens * 0.30 / 1000000)

        # 6. Auto-Escalation Check: Low confidence, negative sentiment, or unsafe content
        auto_escalate = False
        escalation_reason = ""
        
        # Quick sentiment keyword/phrase heuristics + score
        sentiment_score = 0.0
        neg_count = sum(1 for w in ["bad", "terrible", "worst", "hate", "angry", "annoyed", "broken", "useless", "fail"] if w in lowered_text)
        pos_count = sum(1 for w in ["good", "great", "love", "thanks", "perfect", "awesome", "helpful", "nice"] if w in lowered_text)
        
        if neg_count > 0:
            sentiment_score = -0.5 * neg_count
        elif pos_count > 0:
            sentiment_score = 0.5 * pos_count
            
        # Bound sentiment score between -1.0 and 1.0
        sentiment_score = max(-1.0, min(1.0, sentiment_score))
        
        if not is_safe or not is_relevant:
            auto_escalate = True
            escalation_reason = "Supervisor safety validation failed."
        elif confidence < 70:
            auto_escalate = True
            escalation_reason = f"Low supervisor confidence score ({confidence}%)."
        elif sentiment_score <= -0.8:
            auto_escalate = True
            escalation_reason = "Highly negative customer sentiment detected."
            
        if auto_escalate:
            logger.warning(f"Auto-escalation triggered for conv {conv.id}. Reason: {escalation_reason}")
            conv.human_escalated = True
            conv.escalation_reason = escalation_reason
            db.commit()
            
            # Save timeline event
            db.add(TimelineEvent(
                conversation_id=conv.id,
                customer_id=conv.customer_id,
                event_type="escalation",
                details=f"AI auto-escalated conversation. Reason: {escalation_reason}"
            ))
            
            # Save Notification
            db.add(Notification(
                type="escalation" if not is_safe else "low_confidence",
                title=f"Auto-Escalation: {conv.current_agent}",
                body=f"Conversation {conv.id} auto-escalated: {escalation_reason}"
            ))
            db.commit()
            
            # Generate Suggested Replies for manual takeover
            history = get_short_term_memory(db, conv.id)
            suggestions = generate_suggested_replies(message.text, history)
            
            # Send standard response to user
            fallback_text = "I'm passing this conversation to our support team to ensure you get the best possible help. A representative will connect with you shortly."
            message.reply(fallback_text)
            
            # Save outgoing message
            db_reply = Message(
                id=f"ai_reply_{uuid.uuid4().hex[:8]}",
                conversation_id=conv.id,
                sender_type="ai",
                sender_name="System",
                text=fallback_text,
                confidence_score=float(confidence),
                is_supervised=True,
                agent_type="System",
                suggested_replies=json.dumps(suggestions),
                created_at=datetime.datetime.utcnow()
            )
            db.add(db_reply)
            db.commit()
            return
            
        # 7. Deliver Regular AI Response
        message.reply(candidate)
        
        # Save outgoing Message to DB
        ai_msg_id = f"ai_{uuid.uuid4().hex[:8]}"
        db_reply = Message(
            id=ai_msg_id,
            conversation_id=conv.id,
            sender_type="ai",
            sender_name="NexusReach Assistant",
            text=candidate,
            confidence_score=float(confidence),
            is_supervised=True,
            agent_type=intent,
            citations=json.dumps(citations) if citations else None,
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            estimated_cost=estimated_cost,
            response_time_ms=response_time_ms,
            created_at=datetime.datetime.utcnow()
        )
        db.add(db_reply)
        
        # Update conversation aggregate metrics
        conv.sentiment_score = (conv.sentiment_score + sentiment_score) / 2
        conv.ai_confidence_avg = (conv.ai_confidence_avg + confidence) / 2
        conv.current_agent = "Idle"
        db.commit()
        
        # Log Timeline Event for response
        db.add(TimelineEvent(
            conversation_id=conv.id,
            customer_id=conv.customer_id,
            event_type="message",
            details=f"AI replied on {message.channel} (Confidence: {confidence}%, Intent: {intent})"
        ))
        
        # Log sentiment change timeline event if it swings significantly
        if sentiment_score != 0.0:
            db.add(TimelineEvent(
                conversation_id=conv.id,
                customer_id=conv.customer_id,
                event_type="sentiment_change",
                details=f"Sentiment registered as {sentiment_score} (Daily Average updated)."
            ))
            
        # Notify about negative sentiment alerts
        if sentiment_score <= -0.5:
            db.add(Notification(
                type="sentiment",
                title="Negative Sentiment Detected",
                body=f"Negative sentiment score ({sentiment_score}) registered for conversation {conv.id}."
            ))
            
        db.commit()

        # 8. Extractions: Lead Extraction and Appointment Booking Checks
        # Run Lead Extractor
        lead_data = run_lead_extractor(message.text, candidate)
        if lead_data:
            # Check if lead already exists
            existing_lead = db.query(Lead).filter(Lead.conversation_id == conv.id).first()
            score = lead_data.get("lead_score", "Cold")
            prob = lead_data.get("conversion_probability", 0.0)
            reason = lead_data.get("scoring_reason", "")
            
            # Log learned preference memories
            if lead_data.get("name"):
                save_long_term_fact(db, conv.id, conv.customer_id, "contact_name", lead_data["name"])
            if lead_data.get("email"):
                save_long_term_fact(db, conv.id, conv.customer_id, "contact_email", lead_data["email"])
            if lead_data.get("phone"):
                save_long_term_fact(db, conv.id, conv.customer_id, "contact_phone", lead_data["phone"])
            if lead_data.get("company"):
                save_long_term_fact(db, conv.id, conv.customer_id, "company_name", lead_data["company"])
                
            if not existing_lead:
                logger.info(f"Extracting new lead for conversation {conv.id} with score {score}")
                new_lead = Lead(
                    conversation_id=conv.id,
                    name=lead_data.get("name") or sender_name,
                    email=lead_data.get("email") or sender_address if "@" in sender_address else None,
                    phone=lead_data.get("phone"),
                    company=lead_data.get("company"),
                    lead_score=score,
                    conversion_probability=prob,
                    scoring_reason=reason,
                    status="New",
                    notes="Auto-extracted by AI Lead Qualification Agent."
                )
                db.add(new_lead)
                db.commit()
                
                # Notification and Timeline
                db.add(TimelineEvent(
                    conversation_id=conv.id,
                    customer_id=conv.customer_id,
                    event_type="lead_status",
                    details=f"Lead auto-qualified as {score.upper()} (Conversion probability: {int(prob*100)}%)."
                ))
                db.add(Notification(
                    type="lead",
                    title=f"New {score} Lead Identified",
                    body=f"Qualified new {score} lead '{new_lead.name}' from conversation {conv.id}."
                ))
                db.commit()

        # Run Appointment Extractor
        appt_data = run_appointment_extractor(message.text, candidate)
        if appt_data:
            try:
                appt_time_str = appt_data.get("appointment_time")
                appt_time = datetime.datetime.fromisoformat(appt_time_str.replace("Z", "+00:00"))
                
                new_appt = Appointment(
                    conversation_id=conv.id,
                    customer_name=appt_data.get("customer_name") or sender_name,
                    customer_email=appt_data.get("customer_email") or (sender_address if "@" in sender_address else None),
                    appointment_time=appt_time,
                    notes=appt_data.get("notes") or "Scheduled sales discussion."
                )
                db.add(new_appt)
                db.commit()
                
                # Log timeline & notification
                db.add(TimelineEvent(
                    conversation_id=conv.id,
                    customer_id=conv.customer_id,
                    event_type="appointment",
                    details=f"Appointment booked for {appt_time.strftime('%Y-%m-%d %H:%M UTC')}."
                ))
                db.add(Notification(
                    type="appt",
                    title="Appointment Booked",
                    body=f"New appointment booked for {new_appt.customer_name} at {appt_time.strftime('%Y-%m-%d %H:%M UTC')}."
                ))
                db.commit()
                logger.info(f"Booked appointment for customer at {appt_time}")
            except Exception as ex:
                logger.error(f"Failed parsing appointment time '{appt_data.get('appointment_time')}': {ex}")

    except Exception as e:
        logger.exception(f"Error handling message {message.id}: {e}")
        db.rollback()
    finally:
        db.close()

def run_agent_loop():
    """Dynamically initializes CommClient and polls the listener loop forever."""
    global agent_running, client_instance
    agent_running = True
    
    logger.info("Starting Caspian SDK listener worker loop...")
    
    while agent_running:
        # Load keys on startup/check loop
        api_key = os.getenv("CASPIAN_API_KEY")
        if not api_key:
            logger.warning("No CASPIAN_API_KEY set in environment. Retrying connection in 5 seconds...")
            time.sleep(5)
            continue
            
        try:
            logger.info("Initializing Caspian CommClient...")
            client = CommClient(api_key=api_key)
            client_instance = client
            
            # Register message handler
            client.on_message(on_message_received)
            
            # 1. Connect default Email inbox
            try:
                inbox = client.connect_email()
                logger.info(f"Caspian Email connected: {inbox.get('address')}")
            except Exception as e:
                logger.warning(f"Failed to connect default email channel: {e}")
                
            # 2. Check for active Telegram bot token in environment
            telegram_token = os.getenv("TELEGRAM_BOT_TOKEN")
            if telegram_token:
                try:
                    logger.info("Found Telegram bot token in environment. Connecting channel...")
                    conn = client.connect_telegram(bot_token=telegram_token)
                    logger.info(f"Caspian Telegram connected. Connection ID: {conn.get('id')}")
                except Exception as e:
                    logger.error(f"Failed to connect Telegram channel: {e}")
            else:
                logger.info("No TELEGRAM_BOT_TOKEN found in environment. Telegram channel is pending dashboard connection.")
                
            # Start listener loop (blocking)
            logger.info("Caspian CommClient is listening for events...")
            client.listen()
            
        except Exception as e:
            logger.error(f"Error in Caspian client event listener: {e}. Reconnecting in 10s...")
            time.sleep(10)

def start_agent_thread():
    """Spawns the Caspian listener worker in a separate background daemon thread."""
    thread = threading.Thread(target=run_agent_loop, daemon=True)
    thread.start()
    logger.info("Spawned Caspian background client listener thread.")
    return thread

if __name__ == "__main__":
    logger.info("Running agent.py directly...")
    # Initialize DB tables
    Base.metadata.create_all(bind=engine)
    run_agent_loop()