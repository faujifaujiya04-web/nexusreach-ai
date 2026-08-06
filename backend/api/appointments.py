from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database.connection import get_db
from backend.models.db_models import Appointment
from backend.api.auth import get_current_user
from backend.utils.logger import setup_logger

logger = setup_logger("api_appointments")
router = APIRouter(prefix="/appointments", tags=["Appointments"])

@router.get("/")
def list_appointments(db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """List all AI-scheduled calendar appointments."""
    return db.query(Appointment).order_by(Appointment.appointment_time.asc()).all()
