import datetime
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from backend.models.db_models import Conversation, Message, CustomerPreference, TimelineEvent
from backend.utils.logger import setup_logger

logger = setup_logger("memory_service")

def get_short_term_memory(db: Session, conversation_id: str, limit: int = 10) -> List[Dict[str, str]]:
    """Retrieve the recent message exchanges formatted for Gemini."""
    messages = (
        db.query(Message)
        .filter(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.asc())
        .limit(limit)
        .all()
    )
    
    formatted = []
    for msg in messages:
        # Map sender types: 'user' -> 'user', 'ai' -> 'model', 'human' -> 'model' (as human acts on behalf of agent)
        role = "user" if msg.sender_type == "user" else "model"
        formatted.append({
            "role": role,
            "text": msg.text
        })
    return formatted

def get_long_term_memory(db: Session, customer_id: str) -> Dict[str, str]:
    """Retrieve long-term facts and preferences for a customer."""
    if not customer_id:
        return {}
        
    preferences = (
        db.query(CustomerPreference)
        .filter(CustomerPreference.customer_id == customer_id)
        .all()
    )
    return {pref.key: pref.value for pref in preferences}

def save_long_term_fact(db: Session, conversation_id: str, customer_id: str, key: str, value: str):
    """Save or update a customer preference, logging it in the timeline."""
    if not customer_id or not key:
        return
        
    pref = (
        db.query(CustomerPreference)
        .filter(CustomerPreference.customer_id == customer_id, CustomerPreference.key == key)
        .first()
    )
    
    action = "updated" if pref else "learned"
    
    if pref:
        pref.value = value
        pref.last_updated = datetime.datetime.utcnow()
    else:
        pref = CustomerPreference(
            customer_id=customer_id,
            key=key,
            value=value
        )
        db.add(pref)
        
    db.commit()
    
    # Log timeline event
    event = TimelineEvent(
        conversation_id=conversation_id,
        customer_id=customer_id,
        event_type="lead_status",  # Memory update category
        details=f"AI {action} customer detail - '{key}': {value}"
    )
    db.add(event)
    db.commit()
    logger.info(f"Long-term memory {action} for customer {customer_id}: {key}={value}")

def get_conversation_summary(db: Session, conversation_id: str) -> str:
    """Retrieve the summary of a conversation if it exists."""
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    return conv.last_summary if conv and conv.last_summary else ""

def update_conversation_summary(db: Session, conversation_id: str, summary: str):
    """Update the conversation summary field in database."""
    conv = db.query(Conversation).filter(Conversation.id == conversation_id).first()
    if conv:
        conv.last_summary = summary
        db.commit()
        logger.info(f"Updated conversation summary for {conversation_id}")
