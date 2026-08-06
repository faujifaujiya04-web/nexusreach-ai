from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
import json

from backend.database.connection import get_db
from backend.models.db_models import Conversation, Lead, Appointment, Message
from backend.services.gemini_service import run_dashboard_assistant
from backend.api.auth import get_current_user
from backend.utils.logger import setup_logger

logger = setup_logger("api_executive_insights")
router = APIRouter(prefix="/executive-insights", tags=["Executive Insights"])

@router.get("/")
def get_executive_insights(db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Generate high-level business summaries and recommendations using the Analytics Agent."""
    # Gather database summary metadata
    total_convs = db.query(Conversation).count()
    leads_count = db.query(Lead).count()
    hot_leads = db.query(Lead).filter(Lead.lead_score == "Hot").count()
    warm_leads = db.query(Lead).filter(Lead.lead_score == "Warm").count()
    appt_count = db.query(Appointment).count()
    
    # Calculate conversion probabilities
    leads = db.query(Lead).all()
    avg_conversion = sum(l.conversion_probability for l in leads) / max(1, len(leads))
    
    # Sentiment
    pos_sentiment = db.query(Conversation).filter(Conversation.sentiment_score > 0.1).count()
    neg_sentiment = db.query(Conversation).filter(Conversation.sentiment_score < -0.1).count()
    neutral_sentiment = db.query(Conversation).filter(
        Conversation.sentiment_score >= -0.1, 
        Conversation.sentiment_score <= 0.1
    ).count()
    
    # Cost
    from sqlalchemy import func
    total_cost = db.query(func.sum(Message.estimated_cost)).filter(Message.sender_type == "ai").scalar() or 0.0
    
    analytics_summary = {
        "active_conversations": total_convs,
        "qualified_leads": leads_count,
        "hot_leads": hot_leads,
        "warm_leads": warm_leads,
        "scheduled_appointments": appt_count,
        "average_conversion_probability": round(avg_conversion * 100, 1),
        "sentiment_split": {
            "positive": pos_sentiment,
            "neutral": neutral_sentiment,
            "negative": neg_sentiment
        },
        "estimated_ai_cost_usd": round(total_cost, 4)
    }
    
    # Run through Gemini Analytics Agent model
    from backend.services.gemini_service import gemini_client, MODEL_NAME, types
    
    insights_text = ""
    if gemini_client:
        try:
            prompt = f"""You are the NexusReach Executive Intelligence Analyst.
            
Database Metrics Summary: {json.dumps(analytics_summary)}

Write a professional Executive Summary report.
Provide:
1. "Business Summary": A neat 2-sentence overview of the customer interaction health, lead pipeline status, and channel efficiency.
2. "Highlights": Bullet points highlighting key positive trends (e.g. lead scores, appointment booking rates, low cost overhead).
3. "AI Business Recommendations": 3 actionable, structured suggestions for the administrators (clearly marked as AI-generated suggestions, e.g. 'Optimize staffing during peak hours...').

Write in markdown formatting with clean headers. Keep it concise.
"""
            response = gemini_client.models.generate_content(
                model=MODEL_NAME,
                contents=prompt,
                config=types.GenerateContentConfig(temperature=0.3)
            )
            insights_text = response.text
        except Exception as e:
            logger.warning(f"Failed to generate executive insights via LLM: {e}")
            
    # Heuristics Fallback if LLM offline/exhausted
    if not insights_text:
        insights_text = f"""### Executive Dashboard Insights (Local Analysis Mode)

**Business Summary:**
NexusReach AI has processed **{total_convs} active conversations** yielding **{leads_count} qualified leads** and **{appt_count} booked appointments**. The overall pipeline conversion probability is running at **{round(avg_conversion * 100, 1)}%** with a highly efficient cost margin of **${round(total_cost, 4)} USD**.

**Highlights:**
* High Sales Interest: Identified **{hot_leads} Hot Leads** showing immediate intent.
* Customer Retention: Positive sentiment represents **{pos_sentiment} conversations** with minimal customer friction.
* Low Operational Costs: Token utilization is fully optimized.

**AI Business Recommendations (Simulated):**
1. *Follow up on Hot Prospects*: Assign human representatives immediately to the {hot_leads} identified hot leads to close contracts.
2. *Review Negative Sentiment Queries*: Inspect the {neg_sentiment} negative conversations to identify common product bugs or policy questions.
3. *Optimize Support Coverage*: Review peaks and verify system capacity matches customer active slots.
"""

    return {
        "summary": analytics_summary,
        "insights_markdown": insights_text
    }
