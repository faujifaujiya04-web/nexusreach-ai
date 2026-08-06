from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database.connection import get_db
from backend.models.db_models import Notification
from backend.api.auth import get_current_user
from backend.utils.logger import setup_logger

logger = setup_logger("api_notifications")
router = APIRouter(prefix="/notifications", tags=["System Notifications"])

@router.get("/")
def list_notifications(db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Fetch all system notifications sorted chronologically."""
    return db.query(Notification).order_by(Notification.created_at.desc()).all()

@router.put("/{notification_id}/read")
def mark_read(notification_id: int, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Mark a single alert notification as read."""
    notif = db.query(Notification).filter(Notification.id == notification_id).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    notif.is_read = True
    db.commit()
    return {"status": "success", "notification_id": notification_id}

@router.put("/read-all")
def mark_all_read(db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Mark all active notifications as read."""
    db.query(Notification).filter(Notification.is_read == False).update({"is_read": True})
    db.commit()
    return {"status": "success", "message": "All notifications marked as read."}
