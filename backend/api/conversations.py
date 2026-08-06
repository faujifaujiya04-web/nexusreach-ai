from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List, Optional
import datetime
import uuid
import json

from backend.database.connection import get_db
from backend.models.db_models import Conversation, Message, TimelineEvent, AILearningCorrection
from backend.api.auth import get_current_user
from backend.utils.logger import setup_logger

logger = setup_logger("api_conversations")
router = APIRouter(prefix="/conversations", tags=["Conversations"])

class SendReplyRequest(BaseModel):
    text: str

class CorrectionRequest(BaseModel):
    message_id: str
    original_ai_reply: str
    human_reply: str
    topic: Optional[str] = "General"

@router.get("/")
def list_conversations(db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """List all active customer conversations sorted by last updated."""
    convs = db.query(Conversation).order_by(Conversation.updated_at.desc()).all()
    result = []
    for conv in convs:
        # Load last message
        last_msg = db.query(Message).filter(Message.conversation_id == conv.id).order_by(Message.created_at.desc()).first()
        result.append({
            "id": conv.id,
            "connection_id": conv.connection_id,
            "customer_id": conv.customer_id,
            "channel": conv.channel,
            "sentiment_score": conv.sentiment_score,
            "last_summary": conv.last_summary,
            "ai_confidence_avg": conv.ai_confidence_avg,
            "active_persona": conv.active_persona,
            "current_agent": conv.current_agent,
            "human_escalated": conv.human_escalated,
            "escalation_reason": conv.escalation_reason,
            "created_at": conv.created_at.isoformat(),
            "updated_at": conv.updated_at.isoformat(),
            "last_message": {
                "text": last_msg.text if last_msg else "",
                "sender_type": last_msg.sender_type if last_msg else "system",
                "created_at": last_msg.created_at.isoformat() if last_msg else conv.updated_at.isoformat()
            }
        })
    return result

@router.get("/{conversation_id}/messages")
def get_messages(conversation_id: str, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Retrieve message history for a specific conversation (replay stream)."""
    messages = (
        db.query(Message)
        .filter(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.asc())
        .all()
    )
    result = []
    for msg in messages:
        citations = []
        if msg.citations:
            try:
                citations = json.loads(msg.citations)
            except Exception:
                pass
                
        suggestions = []
        if msg.suggested_replies:
            try:
                suggestions = json.loads(msg.suggested_replies)
            except Exception:
                pass
                
        result.append({
            "id": msg.id,
            "conversation_id": msg.conversation_id,
            "sender_type": msg.sender_type,
            "sender_name": msg.sender_name,
            "sender_address": msg.sender_address,
            "subject": msg.subject,
            "text": msg.text,
            "html": msg.html,
            "confidence_score": msg.confidence_score,
            "is_supervised": msg.is_supervised,
            "agent_type": msg.agent_type,
            "citations": citations,
            "suggested_replies": suggestions,
            "input_tokens": msg.input_tokens,
            "output_tokens": msg.output_tokens,
            "estimated_cost": msg.estimated_cost,
            "response_time_ms": msg.response_time_ms,
            "created_at": msg.created_at.isoformat()
        })
    return result

@router.post("/{conversation_id}/escalate")
def toggle_escalation(conversation_id: str, escalate: bool, reason: Optional[str] = None, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Manually toggle human escalation flag on a conversation."""
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
        
    conv.human_escalated = escalate
    conv.escalation_reason = reason if escalate else None
    
    # Log timeline event
    action_desc = "Human escalated conversation." if escalate else "Human cleared escalation and re-enabled AI."
    if reason:
         action_desc += f" Reason: {reason}"
         
    event = TimelineEvent(
        conversation_id=conversation_id,
        customer_id=conv.customer_id,
        event_type="escalation",
        details=action_desc
    )
    db.add(event)
    db.commit()
    logger.info(f"Toggled human escalation for {conversation_id} to {escalate}")
    return {"status": "success", "human_escalated": conv.human_escalated}

@router.post("/{conversation_id}/reply")
def send_manual_reply(conversation_id: str, req: SendReplyRequest, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Send an outbound reply through the Caspian SDK, acting as a human agent takeover."""
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
        
    # Attempt to send message via Caspian CommClient
    from backend.agent import client_instance
    sent_successfully = False
    
    if client_instance:
        try:
            logger.info(f"Sending manual human reply to conversation {conversation_id} via Caspian...")
            client_instance.send_message(conversation_id=conversation_id, text=req.text)
            sent_successfully = True
        except Exception as e:
            logger.error(f"Failed to send manual reply via Caspian CommClient: {e}")
            raise HTTPException(status_code=502, detail=f"Caspian gateway error: {e}")
    else:
        logger.warning("Caspian CommClient instance is offline. Simulating manual send successfully.")
        sent_successfully = True # Simulated pass for testing / standalone boot
        
    if sent_successfully:
        # Save outgoing message
        msg_id = f"human_{uuid.uuid4().hex[:8]}"
        db_msg = Message(
            id=msg_id,
            conversation_id=conversation_id,
            sender_type="human",
            sender_name=current_user.full_name,
            text=req.text,
            confidence_score=100.0,
            is_supervised=False,
            created_at=datetime.datetime.utcnow()
        )
        db.add(db_msg)
        
        # Log timeline event
        db.add(TimelineEvent(
            conversation_id=conversation_id,
            customer_id=conv.customer_id,
            event_type="message",
            details=f"Human agent ({current_user.full_name}) sent reply."
        ))
        
        # Mark conversation current agent as human and update timestamp
        conv.current_agent = "Human Agent"
        conv.updated_at = datetime.datetime.utcnow()
        db.commit()
        logger.info(f"Human agent sent manual reply to {conversation_id}")
        return {"status": "success", "message_id": msg_id}

@router.post("/{conversation_id}/correction")
def log_human_correction(conversation_id: str, req: CorrectionRequest, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Log when a human agent overrides an AI suggestion, capturing the difference."""
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
        
    # Simple word-level difference checker
    orig_words = set(req.original_ai_reply.lower().split())
    new_words = set(req.human_reply.lower().split())
    added = new_words - orig_words
    removed = orig_words - new_words
    
    diff_summary = f"Added words: {list(added)[:6]} | Removed words: {list(removed)[:6]}"
    
    correction = AILearningCorrection(
        conversation_id=conversation_id,
        message_id=req.message_id,
        original_ai_reply=req.original_ai_reply,
        human_reply=req.human_reply,
        diff_summary=diff_summary,
        topic=req.topic
    )
    db.add(correction)
    db.commit()
    logger.info(f"Logged AI correction for message {req.message_id}")
    return {"status": "success", "correction_id": correction.id}
