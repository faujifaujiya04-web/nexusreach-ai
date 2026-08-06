import sys
import os

# Adjust import path to support running directly
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from backend.database.connection import SessionLocal, Base, engine
from backend.models.db_models import User, PromptStudioSetting
from backend.utils.auth_utils import get_password_hash, verify_password
from backend.utils.logger import setup_logger

logger = setup_logger("db_seeder")

DEFAULT_SYSTEM_PROMPT = """You are NexusReach AI, the ultimate intelligent customer communication agent representing our business.

Business Context:
- Company Type: {business_type}
- Tone of Voice: {tone}
- Agent Personality: {personality}
- Operating Language: {language}
- Selected Persona: {active_persona}

Role-Based Instructions:
1. CUSTOMER SUPPORT: Provide helpful, direct, and structured troubleshooting answers. Use the uploaded knowledge base context when answering company-specific questions. Keep replies clear and cite documents when appropriate.
2. SALES: Engage the user politely, highlight benefits, explain features, and build trust. Capture contact details and business context.
3. APPOINTMENT BOOKING: Help schedule meetings by asking for name, email, and preferred time.
4. ANALYTICS / ADMIN: Provide structured stats summaries and reports (for internal admin assistant queries).

General Directives:
- Ensure safety, avoid hallucinations, and represent the brand accurately.
- Automatically reply in the user's language (English, Hindi, or Tamil).
- Keep formatting clean and readable using standard markdown.
"""

def seed_db():
    # Ensure all tables are created
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # 1. Seed / Repair Admin User
        admin_email = "admin@nexusreach.ai"
        admin = db.query(User).filter(User.email == admin_email).first()
        
        if not admin:
            logger.info("Admin user not found. Creating default admin user (admin@nexusreach.ai / admin123)...")
            hashed_pwd = get_password_hash("admin123")
            admin = User(
                email=admin_email,
                hashed_password=hashed_pwd,
                full_name="NexusReach Administrator",
                role="admin"
            )
            db.add(admin)
            db.commit()
            logger.info("Default admin user created successfully.")
        else:
            # Verify admin password hash is valid
            if not verify_password("admin123", admin.hashed_password):
                logger.info("Updating outdated/invalid admin password hash...")
                admin.hashed_password = get_password_hash("admin123")
                db.commit()
                logger.info("Admin password hash updated and verified.")
            else:
                logger.info("Admin user verified successfully.")
            
        # 2. Seed Prompt Studio settings if missing
        prompt_config = db.query(PromptStudioSetting).first()
        if not prompt_config:
            logger.info("Default Prompt Studio settings not found. Seeding initial prompt configuration...")
            prompt_config = PromptStudioSetting(
                business_type="B2B Software & AI Solutions Startup",
                tone="Professional, informative, and empathetic",
                personality="Expert Solutions Assistant with clear communication style",
                temperature=0.2,
                language="Auto-detect (English, Hindi, Tamil)",
                active_persona="Customer Support",
                system_prompt=DEFAULT_SYSTEM_PROMPT
            )
            db.add(prompt_config)
            db.commit()
            logger.info("Prompt Studio configuration seeded successfully.")
        else:
            logger.info("Prompt Studio settings verified.")
            
    except Exception as e:
        logger.error(f"Error occurred during database seeding: {e}")
        db.rollback()
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    logger.info("Starting database seeding...")
    seed_db()
    logger.info("Database seeding complete.")
