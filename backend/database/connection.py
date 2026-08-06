import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# Database Configuration
# Absolute path to backend/nexusreach.db ensures consistent DB access regardless of current working directory
default_db_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "nexusreach.db"))
env_db_url = os.getenv("DATABASE_URL")

if not env_db_url or env_db_url.strip() in ("sqlite:///nexusreach.db", "sqlite:///./nexusreach.db"):
    DATABASE_URL = f"sqlite:///{default_db_path}"
else:
    DATABASE_URL = env_db_url

print(f"[DATABASE DEBUG] Resolved DATABASE_URL: {DATABASE_URL}")

# SQLite needs check_same_thread=False since FastAPI handles requests on multiple threads
connect_args = {}
if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

# Create engine
engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    pool_pre_ping=True  # Automatically checks connections and restarts if dropped
)

# Session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Declarative base
Base = declarative_base()

# Enable SQLite foreign key constraints
from sqlalchemy import event
@event.listens_for(engine, "connect")
def set_sqlite_pragma(dbapi_connection, connection_record):
    if DATABASE_URL.startswith("sqlite"):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

# FastAPI Dependency for DB sessions
def get_db():
    db = SessionLocal()
    try:
        yield db
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()
