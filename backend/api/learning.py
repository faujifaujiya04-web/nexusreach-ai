from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from backend.database.connection import get_db
from backend.models.db_models import AILearningCorrection, Message
from backend.api.auth import get_current_user
from backend.utils.logger import setup_logger

logger = setup_logger("api_learning")
router = APIRouter(prefix="/learning", tags=["AI Learning Dashboard"])

@router.get("/corrections")
def list_corrections(db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Retrieve history of human agent corrections and response edits."""
    return db.query(AILearningCorrection).order_by(AILearningCorrection.created_at.desc()).all()

@router.get("/stats")
def get_learning_stats(db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Compile AI correction and accuracy metrics for analytics views."""
    total_corrections = db.query(AILearningCorrection).count()
    total_ai_replies = db.query(Message).filter(Message.sender_type == "ai").count()
    
    # Calculate correction rate (percentage of messages edited)
    correction_rate = 0.0
    if total_ai_replies > 0:
        correction_rate = round((total_corrections / total_ai_replies) * 100, 1)
        
    # Get most corrected topic category
    topic_query = db.query(
        AILearningCorrection.topic, 
        func.count(AILearningCorrection.id)
    ).group_by(AILearningCorrection.topic).order_by(func.count(AILearningCorrection.id).desc()).first()
    
    most_corrected_topic = topic_query[0] if topic_query else "None"
    
    # Compile topic distribution
    distribution = db.query(
        AILearningCorrection.topic,
        func.count(AILearningCorrection.id)
    ).group_by(AILearningCorrection.topic).all()
    
    topic_dist_data = [{"topic": d[0], "count": d[1]} for d in distribution]
    
    return {
        "total_corrections": total_corrections,
        "total_ai_replies": total_ai_replies,
        "correction_rate": correction_rate,
        "accuracy_estimate": round(100.0 - correction_rate, 1),
        "most_corrected_topic": most_corrected_topic,
        "topic_distribution": topic_dist_data
    }
