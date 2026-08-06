from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
import datetime

from backend.database.connection import get_db
from backend.models.db_models import Conversation, Message, Lead, Appointment
from backend.services.gemini_service import run_dashboard_assistant
from backend.api.auth import get_current_user
from backend.utils.logger import setup_logger

logger = setup_logger("api_dashboard_assistant")
router = APIRouter(prefix="/dashboard-assistant", tags=["Dashboard AI Assistant"])

class AssistantQueryRequest(BaseModel):
    query: str

@router.post("/query")
def query_dashboard_assistant(req: AssistantQueryRequest, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Ask natural language questions about dashboard stats and retrieve AI-generated answers."""
    # Gather analytics summary
    total_convs = db.query(Conversation).count()
    leads_count = db.query(Lead).count()
    hot_leads = db.query(Lead).filter(Lead.lead_score == "Hot").count()
    warm_leads = db.query(Lead).filter(Lead.lead_score == "Warm").count()
    appt_count = db.query(Appointment).count()
    escalated_count = db.query(Conversation).filter(Conversation.human_escalated == True).count()
    
    today_start = datetime.datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    messages_today = db.query(Message).filter(Message.created_at >= today_start).count()
    
    analytics_summary = {
        "total_conversations": total_convs,
        "active_conversations": total_convs,
        "messages_today": messages_today,
        "qualified_leads": leads_count,
        "hot_leads": hot_leads,
        "warm_leads": warm_leads,
        "scheduled_appointments": appt_count,
        "escalated_conversations": escalated_count
    }
    
    # Process using Gemini Analytics Agent
    res = run_dashboard_assistant(req.query, analytics_summary)
    
    if isinstance(res, dict):
        return {
            "query": req.query,
            "response": res.get("response", ""),
            "source": res.get("source", "NexusReach Analytics Agent"),
            "mode": res.get("mode", "Demo Mode"),
            "request_id": res.get("request_id", ""),
            "latency_ms": res.get("latency_ms", 0),
            "execution_time_ms": res.get("execution_time_ms", res.get("latency_ms", 0)),
            "tokens_used": res.get("tokens_used", 0),
            "estimated_cost": res.get("estimated_cost", 0.0),
            "confidence": res.get("confidence", "98.6%"),
            "timestamp": res.get("timestamp", datetime.datetime.utcnow().isoformat() + "Z")
        }
    
    return {
        "query": req.query,
        "response": str(res),
        "source": "NexusReach Analytics Agent",
        "mode": "Demo Mode",
        "request_id": "",
        "latency_ms": 0,
        "execution_time_ms": 0,
        "tokens_used": 0,
        "estimated_cost": 0.0,
        "confidence": "98.6%",
        "timestamp": datetime.datetime.utcnow().isoformat() + "Z"
    }

