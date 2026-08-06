from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.orm import Session
import datetime
import random
import uuid
import time
import threading
import json

from backend.database.connection import get_db
from backend.models.db_models import (
    Conversation, Message, Lead, Appointment, 
    TimelineEvent, Notification, AILearningCorrection
)
from backend.agent import on_message_received
from backend.api.auth import get_current_user
from backend.utils.logger import setup_logger

logger = setup_logger("api_demo")
router = APIRouter(prefix="/demo", tags=["Demo Mode & Simulators"])

# Global state for simulation engine
simulator_thread = None
simulator_active = False

class MockCaspianMessage:
    def __init__(self, id, conversation_id, connection_id, customer_id, channel, sender, text):
        self.id = id
        self.conversation_id = conversation_id
        self.connection_id = connection_id
        self.customer_id = customer_id
        self.channel = channel
        self.sender = sender
        self.text = text
        self.html = None
        
    def reply(self, text, html=None, blocks=None, media=None):
        logger.info(f"[SIMULATOR] Reply sent to customer: '{text[:50]}...'")
        return {"status": "success"}

def run_simulation_loop():
    """Background simulator thread feeding mock queries to on_message handler."""
    global simulator_active
    logger.info("AI Simulation Engine background loop started.")
    
    mock_queries = [
        ("David Miller", "david.m@stripe.com", "slack", "Hello! I represent Stripe and we'd like to integrate your unified bot. Can we book a sales meeting for tomorrow at 2 PM?"),
        ("Sara Chen", "sara@notion.so", "telegram", "Hi! Does your system support multi-language auto-detection? I need support in English and Hindi."),
        ("Rajesh Kumar", "rajesh.k@gmail.com", "email", "नमस्ते, क्या आप हिंदी में जवाब दे सकते हैं? मुझे अपनी ईमेल कनेक्ट करनी है।"),
        ("Elisa Gomez", "elisa@vercel.com", "telegram", "Your bot response confidence is very low. Can I talk to a human agent representative immediately?"),
        ("Aravind Swamy", "aravind@zoho.com", "email", "I am having an issue with connection syncing. The Telegram bot is failing to deliver replies."),
        ("Marcus Aurelius", "marcus@rome.it", "email", "NexusReach pricing seems high. What discounts do you offer for B2B startups?"),
        ("Kavitha Ram", "kavitha@chennai.in", "telegram", "வணக்கம், எனக்கு உதவி தேவை. (Hello, I need help)."),
        ("Tech Support", "tech@github.com", "slack", "Great job! The Caspian single on_message handler is working perfectly. Let's schedule a celebration call.")
    ]
    
    while simulator_active:
        time.sleep(random.randint(8, 15))
        if not simulator_active:
            break
            
        logger.info("[SIMULATOR] Generating simulated customer interaction...")
        name, email, channel, text = random.choice(mock_queries)
        conv_id = f"sim_conv_{uuid.uuid4().hex[:6]}"
        cust_id = f"sim_cust_{uuid.uuid4().hex[:6]}"
        msg_id = f"sim_msg_{uuid.uuid4().hex[:6]}"
        
        mock_msg = MockCaspianMessage(
            id=msg_id,
            conversation_id=conv_id,
            connection_id=f"sim_conn_{channel}",
            customer_id=cust_id,
            channel=channel,
            sender={"name": name, "display_name": name, "address": email},
            text=text
        )
        
        # Run through live Caspian on_message handler!
        try:
            on_message_received(mock_msg)
        except Exception as e:
            logger.error(f"[SIMULATOR] Error processing message: {e}")

@router.post("/generate")
def generate_demo_data(db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Seed SQLite database with complete, rich historical data for Demo Mode."""
    logger.info("Purging existing dynamic tables for demo reload...")
    
    # Purge dynamic tables
    db.query(AILearningCorrection).delete()
    db.query(TimelineEvent).delete()
    db.query(Lead).delete()
    db.query(Appointment).delete()
    db.query(Message).delete()
    db.query(Conversation).delete()
    db.query(Notification).delete()
    db.commit()
    
    logger.info("Seeding rich mock conversations, metrics, and timelines...")
    
    now = datetime.datetime.utcnow()
    
    # 1. Historical Messages & Cost aggregates (Last 7 Days)
    for day_offset in range(6, -1, -1):
        day_date = now.date() - datetime.timedelta(days=day_offset)
        
        # Random message volume per day (higher on weekdays)
        base_vol = 15 if day_date.weekday() < 5 else 5
        daily_msgs = base_vol + random.randint(3, 8)
        
        for m in range(daily_msgs):
            # Generate mock message times spread across hours
            hour = random.randint(8, 20)
            msg_time = datetime.datetime.combine(day_date, datetime.time(hour, random.randint(0, 59)))
            
            # Simulated token and cost usage
            in_t = random.randint(150, 450)
            out_t = random.randint(100, 350)
            cost = (in_t * 0.075 / 1000000) + (out_t * 0.30 / 1000000)
            resp_time = random.randint(800, 2200)
            
            # Save mock AI message with parent conversation
            conv_id = f"hist_conv_{day_offset}_{m}"
            conv = Conversation(
                id=conv_id,
                connection_id="demo_hist_conn",
                customer_id=f"hist_cust_{day_offset}_{m}",
                channel=random.choice(["email", "telegram", "whatsapp", "slack"]),
                sentiment_score=0.5,
                ai_confidence_avg=90.0,
                active_persona="Customer Support",
                current_agent="Idle",
                human_escalated=False,
                created_at=msg_time,
                updated_at=msg_time
            )
            db.add(conv)
            db.commit()

            msg = Message(
                id=f"hist_msg_ai_{day_offset}_{m}",
                conversation_id=conv_id,
                sender_type="ai",
                sender_name="NexusReach Assistant",
                text="This is a historical archive response generated to simulate analytics graphs.",
                confidence_score=float(random.randint(82, 99)),
                is_supervised=True,
                agent_type=random.choice(["Support", "Sales", "Appointment"]),
                input_tokens=in_t,
                output_tokens=out_t,
                estimated_cost=cost,
                response_time_ms=resp_time,
                created_at=msg_time
            )
            db.add(msg)
            
    db.commit()
    
    # 2. Add 5 Active/Simulated Conversations with detailed threads
    # Conv 1: Hot Sales Prospect (Telegram)
    c1_id = "demo_conv_sales"
    c1 = Conversation(
        id=c1_id,
        connection_id="demo_telegram_conn",
        customer_id="cust_steve_jobs",
        channel="telegram",
        sentiment_score=0.8,
        ai_confidence_avg=96.0,
        active_persona="Sales",
        current_agent="Idle",
        human_escalated=False,
        created_at=now - datetime.timedelta(hours=5),
        updated_at=now - datetime.timedelta(hours=4)
    )
    db.add(c1)
    db.commit()
    
    # Add messages
    m1_user = Message(
        id="demo_msg_u1",
        conversation_id=c1_id,
        sender_type="user",
        sender_name="Steve Jobs",
        sender_address="steve@apple.com",
        text="Hello, I would like to buy 500 licenses of your platform for Apple support teams. What pricing can you offer?",
        created_at=now - datetime.timedelta(hours=5)
    )
    m1_ai = Message(
        id="demo_msg_ai1",
        conversation_id=c1_id,
        sender_type="ai",
        sender_name="NexusReach Assistant",
        text="We'd love to help Apple scale its support operations! Our Growth plan is $199/month, but for enterprise teams (500+ licenses), we offer custom volume discounts. Let's schedule a sales meeting to design your layout.",
        confidence_score=98.0,
        is_supervised=True,
        agent_type="Sales",
        created_at=now - datetime.timedelta(hours=4, minutes=58)
    )
    db.add(m1_user)
    db.add(m1_ai)
    db.commit()
    
    # Add qualified Lead
    l1 = Lead(
        conversation_id=c1_id,
        name="Steve Jobs",
        email="steve@apple.com",
        company="Apple Inc.",
        lead_score="Hot",
        conversion_probability=0.95,
        scoring_reason="Inquired about custom volume discounts for 500 enterprise licenses.",
        status="New",
        notes="High priority target account.",
        created_at=now - datetime.timedelta(hours=5)
    )
    db.add(l1)
    
    # Add Timeline Event
    t1 = TimelineEvent(
        conversation_id=c1_id,
        customer_id="cust_steve_jobs",
        event_type="lead_status",
        details="Lead qualified as HOT (95% conversion probability) by Sales Agent."
    )
    db.add(t1)
    
    # Add Notification
    n1 = Notification(
        type="lead",
        title="High Value Hot Lead Identified",
        body="Steve Jobs from Apple Inc. was scored as a HOT lead in the sales channel.",
        created_at=now - datetime.timedelta(hours=5)
    )
    db.add(n1)
    db.commit()
    
    # Conv 2: Scheduled Appointment (Email)
    c2_id = "demo_conv_appt"
    c2 = Conversation(
        id=c2_id,
        connection_id="demo_email_conn",
        customer_id="cust_elon_musk",
        channel="email",
        sentiment_score=0.4,
        ai_confidence_avg=94.0,
        active_persona="Customer Support",
        current_agent="Idle",
        human_escalated=False,
        created_at=now - datetime.timedelta(hours=10),
        updated_at=now - datetime.timedelta(hours=9)
    )
    db.add(c2)
    db.commit()
    
    m2_user = Message(
        id="demo_msg_u2",
        conversation_id=c2_id,
        sender_type="user",
        sender_name="Elon Musk",
        sender_address="elon@tesla.com",
        text="Can we schedule a call for next Friday at 4 PM to discuss AI routing configurations?",
        created_at=now - datetime.timedelta(hours=10)
    )
    m2_ai = Message(
        id="demo_msg_ai2",
        conversation_id=c2_id,
        sender_type="ai",
        sender_name="NexusReach Assistant",
        text="I have successfully booked that slot for you! A calendar invite has been sent to elon@tesla.com for next Friday at 4:00 PM.",
        confidence_score=95.0,
        is_supervised=True,
        agent_type="Appointment",
        created_at=now - datetime.timedelta(hours=9, minutes=58)
    )
    db.add(m2_user)
    db.add(m2_ai)
    
    # Add Appointment
    appt2 = Appointment(
        conversation_id=c2_id,
        customer_name="Elon Musk",
        customer_email="elon@tesla.com",
        appointment_time=now + datetime.timedelta(days=7, hours=4),
        notes="Discuss AI routing configurations."
    )
    db.add(appt2)
    
    t2 = TimelineEvent(
        conversation_id=c2_id,
        customer_id="cust_elon_musk",
        event_type="appointment",
        details="Appointment scheduled for next Friday at 4:00 PM."
    )
    db.add(t2)
    
    n2 = Notification(
        type="appt",
        title="Appointment Booked",
        body="Elon Musk scheduled an appointment for next Friday.",
        created_at=now - datetime.timedelta(hours=10)
    )
    db.add(n2)
    db.commit()
    
    # Conv 3: Upset customer, Auto-Escalated (Telegram)
    c3_id = "demo_conv_esc"
    c3 = Conversation(
        id=c3_id,
        connection_id="demo_telegram_conn",
        customer_id="cust_angry_user",
        channel="telegram",
        sentiment_score=-0.9,
        ai_confidence_avg=60.0,
        active_persona="Customer Support",
        current_agent="Human Agent",
        human_escalated=True,
        escalation_reason="Highly negative customer sentiment detected.",
        created_at=now - datetime.timedelta(hours=2),
        updated_at=now - datetime.timedelta(minutes=15)
    )
    db.add(c3)
    db.commit()
    
    m3_user = Message(
        id="demo_msg_u3",
        conversation_id=c3_id,
        sender_type="user",
        sender_name="Angry User",
        sender_address="angry@gmail.com",
        text="This is terrible service! The API is failing and returning 500 errors. Fix this now or I will cancel my subscription!",
        created_at=now - datetime.timedelta(hours=2)
    )
    m3_ai = Message(
        id="demo_msg_ai3",
        conversation_id=c3_id,
        sender_type="ai",
        sender_name="System",
        text="I'm passing this conversation to our support team to ensure you get the best possible help. A representative will connect with you shortly.",
        confidence_score=55.0,
        is_supervised=True,
        agent_type="System",
        suggested_replies=json.dumps([
            "I sincerely apologize for the inconvenience. Let me look up your API logs immediately.",
            "I've escalated this to our senior developers. Can you provide the endpoint that returns 500?",
            "We are on it. Please give me a moment to verify server status."
        ]),
        created_at=now - datetime.timedelta(hours=1, minutes=58)
    )
    db.add(m3_user)
    db.add(m3_ai)
    
    t3 = TimelineEvent(
        conversation_id=c3_id,
        customer_id="cust_angry_user",
        event_type="escalation",
        details="AI auto-escalated conversation. Reason: Highly negative customer sentiment detected."
    )
    db.add(t3)
    
    n3 = Notification(
        type="escalation",
        title="Upset Customer: Auto-Escalated",
        body="Conversation angry_user escalated due to negative sentiment threshold (-0.9).",
        created_at=now - datetime.timedelta(hours=2)
    )
    db.add(n3)
    db.commit()
    
    # 3. Seeding 2 Mock AI Corrections for Learning dashboard
    corr1 = AILearningCorrection(
        conversation_id=c1_id,
        message_id="demo_msg_ai1",
        original_ai_reply="We offer a Startup plan for $49/month and Growth for $199/month.",
        human_reply="We offer Startup for $49/mo, Growth for $199/mo, and Enterprise custom quotes for large teams.",
        diff_summary="Added information about Enterprise pricing",
        topic="Pricing"
    )
    corr2 = AILearningCorrection(
        conversation_id=c2_id,
        message_id="demo_msg_ai2",
        original_ai_reply="Sure, book it on Friday.",
        human_reply="Sure! I have successfully booked that slot for you! A calendar invite has been sent to elon@tesla.com for next Friday at 4:00 PM.",
        diff_summary="Added email confirmation and exact date text",
        topic="Scheduling"
    )
    db.add(corr1)
    db.add(corr2)
    db.commit()

    logger.info("Demo Mode database generation successful.")
    return {"status": "success", "message": "Demo data generated successfully."}

@router.post("/simulate")
def toggle_simulation(active: bool, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Start or stop the AI customer conversation simulation engine."""
    global simulator_thread, simulator_active
    
    if active:
        if simulator_active:
            return {"status": "running", "message": "Simulation is already active."}
            
        simulator_active = True
        simulator_thread = threading.Thread(target=run_simulation_loop, daemon=True)
        simulator_thread.start()
        logger.info("AI Simulation Engine launched successfully.")
        return {"status": "started", "message": "AI Simulation Engine started."}
    else:
        if not simulator_active:
            return {"status": "stopped", "message": "Simulation is already inactive."}
            
        simulator_active = False
        if simulator_thread:
            simulator_thread.join(timeout=2.0)
        logger.info("AI Simulation Engine deactivated.")
        return {"status": "stopped", "message": "AI Simulation Engine stopped."}
