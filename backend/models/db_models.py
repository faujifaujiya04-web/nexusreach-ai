import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from backend.database.connection import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, default="admin", nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class PromptStudioSetting(Base):
    __tablename__ = "prompt_studio_settings"
    
    id = Column(Integer, primary_key=True, index=True)
    business_type = Column(String, default="SaaS Platform", nullable=False)
    tone = Column(String, default="Professional & Helpful", nullable=False)
    personality = Column(String, default="Supportive AI Expert", nullable=False)
    temperature = Column(Float, default=0.2, nullable=False)
    language = Column(String, default="Auto-detect", nullable=False)
    active_persona = Column(String, default="Customer Support", nullable=False)
    system_prompt = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Conversation(Base):
    __tablename__ = "conversations"
    
    id = Column(String, primary_key=True, index=True)  # Maps to Caspian Conversation ID
    connection_id = Column(String, index=True, nullable=False)
    customer_id = Column(String, index=True, nullable=True)
    channel = Column(String, index=True, nullable=False)  # 'email', 'telegram', etc.
    sentiment_score = Column(Float, default=0.0)  # Average sentiment
    last_summary = Column(Text, nullable=True)
    ai_confidence_avg = Column(Float, default=100.0)
    active_persona = Column(String, default="Customer Support")
    current_agent = Column(String, default="Intent Router")
    human_escalated = Column(Boolean, default=False, nullable=False)
    escalation_reason = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    
    # Relationships
    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")
    leads = relationship("Lead", back_populates="conversation", cascade="all, delete-orphan")
    appointments = relationship("Appointment", back_populates="conversation", cascade="all, delete-orphan")
    timeline_events = relationship("TimelineEvent", back_populates="conversation", cascade="all, delete-orphan")
    corrections = relationship("AILearningCorrection", back_populates="conversation", cascade="all, delete-orphan")

class Message(Base):
    __tablename__ = "messages"
    
    id = Column(String, primary_key=True, index=True)  # Caspian Message ID or generated UUID
    conversation_id = Column(String, ForeignKey("conversations.id"), nullable=False)
    sender_type = Column(String, nullable=False)  # 'user', 'ai', 'human'
    sender_name = Column(String, nullable=True)
    sender_address = Column(String, nullable=True)
    subject = Column(String, nullable=True)
    text = Column(Text, nullable=False)
    html = Column(Text, nullable=True)
    confidence_score = Column(Float, nullable=True)  # Supervisor confidence
    is_supervised = Column(Boolean, default=False)
    agent_type = Column(String, nullable=True)  # Support, Sales, Appt, etc.
    citations = Column(Text, nullable=True)  # JSON-serialized list of document/page references
    suggested_replies = Column(Text, nullable=True)  # JSON-serialized list of 3 suggested replies
    
    # Tokens & Cost
    input_tokens = Column(Integer, default=0)
    output_tokens = Column(Integer, default=0)
    estimated_cost = Column(Float, default=0.0)
    response_time_ms = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Relationships
    conversation = relationship("Conversation", back_populates="messages")
    corrections = relationship("AILearningCorrection", back_populates="message", cascade="all, delete-orphan")

class Lead(Base):
    __tablename__ = "leads"
    
    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(String, ForeignKey("conversations.id"), nullable=False)
    name = Column(String, nullable=True)
    email = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    company = Column(String, nullable=True)
    lead_score = Column(String, default="Cold")  # 'Hot', 'Warm', 'Cold'
    conversion_probability = Column(Float, default=0.0)  # 0.0 to 1.0
    scoring_reason = Column(Text, nullable=True)
    status = Column(String, default="New")  # 'New', 'Contacted', 'Qualified', 'Closed'
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    
    conversation = relationship("Conversation", back_populates="leads")

class Appointment(Base):
    __tablename__ = "appointments"
    
    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(String, ForeignKey("conversations.id"), nullable=False)
    customer_name = Column(String, nullable=True)
    customer_email = Column(String, nullable=True)
    appointment_time = Column(DateTime, nullable=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    conversation = relationship("Conversation", back_populates="appointments")

class Document(Base):
    __tablename__ = "documents"
    
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    file_type = Column(String, nullable=False)  # 'pdf', 'docx', 'faq', 'txt'
    text_content = Column(Text, nullable=False)
    embedding_key = Column(String, nullable=True)  # Placeholder for external index
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class CustomerPreference(Base):
    __tablename__ = "customer_preferences"
    
    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(String, index=True, nullable=False)
    key = Column(String, index=True, nullable=False)
    value = Column(Text, nullable=False)
    last_updated = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

class TimelineEvent(Base):
    __tablename__ = "timeline_events"
    
    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(String, ForeignKey("conversations.id"), nullable=False)
    customer_id = Column(String, index=True, nullable=True)
    event_type = Column(String, index=True, nullable=False)  # 'message', 'appointment', 'lead_status', 'sentiment_change', 'escalation', 'purchase', 'channel_switch'
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    details = Column(Text, nullable=False)
    
    conversation = relationship("Conversation", back_populates="timeline_events")

class AILearningCorrection(Base):
    __tablename__ = "ai_learning_corrections"
    
    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(String, ForeignKey("conversations.id"), nullable=False)
    message_id = Column(String, ForeignKey("messages.id"), nullable=False)
    original_ai_reply = Column(Text, nullable=False)
    human_reply = Column(Text, nullable=False)
    diff_summary = Column(Text, nullable=True)
    topic = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    conversation = relationship("Conversation", back_populates="corrections")
    message = relationship("Message", back_populates="corrections")

class Notification(Base):
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    type = Column(String, index=True, nullable=False)  # 'escalation', 'sentiment', 'lead', 'appt', 'kb', 'supervisor', 'low_confidence'
    title = Column(String, nullable=False)
    body = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
