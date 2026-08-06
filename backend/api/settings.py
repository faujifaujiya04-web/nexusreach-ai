from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
import os

from backend.database.connection import get_db
from backend.models.db_models import PromptStudioSetting
from backend.api.auth import get_current_user
from backend.utils.logger import setup_logger

logger = setup_logger("api_settings")
router = APIRouter(prefix="/settings", tags=["Prompt Studio"])

class SettingsUpdate(BaseModel):
    business_type: str
    tone: str
    personality: str
    temperature: float
    language: str
    active_persona: str
    system_prompt: str

class TelegramConnectRequest(BaseModel):
    bot_token: str

@router.get("/")
def get_settings(db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Fetch current Prompt Studio parameters and masked API credentials."""
    setting = db.query(PromptStudioSetting).first()
    if not setting:
        # Seeding fallback in case seed was skipped
        from backend.database.seed import seed_db
        seed_db()
        setting = db.query(PromptStudioSetting).first()
        
    caspian_key = os.getenv("CASPIAN_API_KEY", "")
    telegram_token = os.getenv("TELEGRAM_BOT_TOKEN", "")
    gemini_key = os.getenv("GEMINI_API_KEY", "")
    
    return {
        "prompt_settings": {
            "business_type": setting.business_type,
            "tone": setting.tone,
            "personality": setting.personality,
            "temperature": setting.temperature,
            "language": setting.language,
            "active_persona": setting.active_persona,
            "system_prompt": setting.system_prompt
        },
        "credentials": {
            "has_caspian_key": len(caspian_key) > 0,
            "caspian_key_masked": f"comm_...{caspian_key[-6:]}" if len(caspian_key) > 6 else "None",
            "has_telegram_token": len(telegram_token) > 0,
            "telegram_token_masked": f"...{telegram_token[-6:]}" if len(telegram_token) > 6 else "None",
            "has_gemini_key": len(gemini_key) > 0
        }
    }

@router.post("/")
def update_settings(req: SettingsUpdate, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Update Prompt Studio system instruction variables dynamically."""
    setting = db.query(PromptStudioSetting).first()
    if not setting:
        setting = PromptStudioSetting()
        db.add(setting)
        
    setting.business_type = req.business_type
    setting.tone = req.tone
    setting.personality = req.personality
    setting.temperature = req.temperature
    setting.language = req.language
    setting.active_persona = req.active_persona
    setting.system_prompt = req.system_prompt
    
    db.commit()
    logger.info(f"Prompt Studio configuration updated by {current_user.email}")
    return {"status": "success", "message": "Settings updated dynamically."}

@router.post("/connect-telegram")
def connect_telegram(req: TelegramConnectRequest, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Connect a new Telegram bot token dynamically, triggering Caspian reconnection."""
    if not req.bot_token:
        raise HTTPException(status_code=400, detail="Bot token is empty")
        
    # Write to local environment memory (updates local cache)
    os.environ["TELEGRAM_BOT_TOKEN"] = req.bot_token
    
    # Try updating .env file on disk to persist changes across server reboots
    try:
        env_lines = []
        env_path = os.path.join(os.path.dirname(__file__), "../.env")
        
        if os.path.exists(env_path):
            with open(env_path, "r") as f:
                env_lines = f.readlines()
                
            token_updated = False
            for i, line in enumerate(env_lines):
                if line.startswith("TELEGRAM_BOT_TOKEN="):
                    env_lines[i] = f"TELEGRAM_BOT_TOKEN={req.bot_token}\n"
                    token_updated = True
                    break
            if not token_updated:
                env_lines.append(f"TELEGRAM_BOT_TOKEN={req.bot_token}\n")
        else:
            env_lines = [f"TELEGRAM_BOT_TOKEN={req.bot_token}\n"]
            
        with open(env_path, "w") as f:
            f.writelines(env_lines)
            
    except Exception as e:
        logger.warning(f"Could not persist Telegram token to .env file: {e}")
        
    # Trigger reconnection hook on Caspian CommClient
    from backend.agent import client_instance
    if client_instance:
        try:
            logger.info("Caspian CommClient is active. Re-connecting Telegram bot...")
            client_instance.connect_telegram(bot_token=req.bot_token)
            return {"status": "success", "message": "Telegram channel dynamically connected through Caspian."}
        except Exception as e:
            logger.error(f"Failed dynamically registering Telegram with Caspian: {e}")
            raise HTTPException(status_code=502, detail=f"Caspian gateway connection failed: {e}")
            
    return {"status": "success", "message": "Telegram token saved. Channel will load on next worker startup."}
