# pyrefly: ignore [missing-import]
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.database.connection import engine, Base
from backend.database.seed import seed_db

import os
# pyrefly: ignore [missing-import]
from dotenv import load_dotenv
from backend.utils.logger import setup_logger

logger = setup_logger("fastapi_main")

# Load environment variables explicitly from absolute directory location
dotenv_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env")
load_dotenv(dotenv_path=dotenv_path)

# Try importing background Caspian SDK listener safely
try:
    from backend.agent import start_agent_thread, CASPIAN_AVAILABLE
except ImportError:
    CASPIAN_AVAILABLE = False
    def start_agent_thread():
        logger.info("Caspian SDK unavailable. Running in Demo Mode.")
        return None

from backend.api import (
    auth, conversations, leads, appointments, 
    settings, documents, analytics, 
    dashboard_assistant, demo, health, notifications, learning,
    executive_insights, websocket, security
)

# Non-blocking check for API credentials
caspian_key = os.getenv("CASPIAN_API_KEY")
gemini_key = os.getenv("GEMINI_API_KEY")

if not caspian_key or not CASPIAN_AVAILABLE:
    logger.info("Caspian SDK unavailable. Running in Demo Mode.")
if not gemini_key:
    logger.warning("GEMINI_API_KEY not configured. Running fallback local heuristics.")

app = FastAPI(
    title="NexusReach AI Backend API",
    description="Enterprise-grade B2B SaaS platform orchestrating multi-channel Caspian communications and Gemini agents.",
    version="1.0.0"
)

# Configure CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Enterprise Security Headers Middleware
@app.middleware("http")
async def add_security_headers(request, call_next):
    response = await call_next(request)
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    return response

# Register API Routers
app.include_router(auth.router, prefix="/api")
app.include_router(conversations.router, prefix="/api")
app.include_router(leads.router, prefix="/api")
app.include_router(appointments.router, prefix="/api")
app.include_router(settings.router, prefix="/api")
app.include_router(documents.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(dashboard_assistant.router, prefix="/api")
app.include_router(notifications.router, prefix="/api")
app.include_router(learning.router, prefix="/api")
app.include_router(demo.router, prefix="/api")
app.include_router(health.router, prefix="/api")
app.include_router(executive_insights.router, prefix="/api")
app.include_router(websocket.router, prefix="/api")
app.include_router(security.router, prefix="/api")

@app.on_event("startup")
def on_startup():
    logger.info("FastAPI service starting up...")
    
    # 1. Ensure SQLite database schema tables are created
    logger.info("Ensuring database tables are initialized...")
    Base.metadata.create_all(bind=engine)
    
    # 2. Run Database Seeding
    logger.info("Seeding default database records...")
    try:
        seed_db()
    except Exception as e:
        logger.error(f"Seeding failed: {e}")
        
    # 3. Start Background Caspian Event Listener thread if SDK is available
    logger.info("Checking Caspian SDK background listener status...")
    try:
        start_agent_thread()
    except Exception as e:
        logger.warning(f"Caspian SDK listener initialization skipped: {e}. Running in Demo Mode.")
        
    logger.info("FastAPI startup process complete.")

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "NexusReach AI Backend Server",
        "documentation": "/docs"
    }
