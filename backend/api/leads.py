from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from backend.database.connection import get_db
from backend.models.db_models import Lead, TimelineEvent
from backend.api.auth import get_current_user
from backend.utils.logger import setup_logger

logger = setup_logger("api_leads")
router = APIRouter(prefix="/leads", tags=["Leads Pipeline"])

class LeadStatusUpdate(BaseModel):
    status: str  # 'New', 'Contacted', 'Qualified', 'Closed'

@router.get("/")
def list_leads(db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """List all AI-qualified customer leads."""
    return db.query(Lead).order_by(Lead.updated_at.desc()).all()

@router.put("/{lead_id}/status")
def update_lead_status(lead_id: int, req: LeadStatusUpdate, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Update a lead status in the CRM pipeline."""
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
        
    old_status = lead.status
    lead.status = req.status
    
    # Log timeline event
    event = TimelineEvent(
        conversation_id=lead.conversation_id,
        event_type="lead_status",
        details=f"Lead status updated from {old_status.upper()} to {req.status.upper()} by human agent ({current_user.full_name})."
    )
    db.add(event)
    db.commit()
    logger.info(f"Updated lead {lead_id} status to {req.status}")
    return {"status": "success", "lead_id": lead.id, "new_status": lead.status}
