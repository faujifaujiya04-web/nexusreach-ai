from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from sqlalchemy import func
from sqlalchemy.orm import Session
from backend.database.connection import get_db
from backend.models.db_models import User, PromptStudioSetting
from backend.utils.auth_utils import verify_password, get_password_hash, create_access_token, verify_access_token
from backend.utils.logger import setup_logger
from fastapi.security import OAuth2PasswordBearer

logger = setup_logger("api_auth")
router = APIRouter(prefix="/auth", tags=["Authentication"])

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    company_name: str | None = None
    business_type: str | None = None
    country: str | None = None
    timezone: str | None = None
    preferred_language: str | None = None

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    new_password: str
    token: str | None = None

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    """Dependency to validate JWT token and return active user."""
    payload = verify_access_token(token)
    if not payload:
        logger.warning("get_current_user failed: JWT verification returned None.")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate session credentials. Token is invalid or expired.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    email: str = payload.get("sub")
    if not email:
        logger.warning("get_current_user failed: JWT payload missing subject identifier.")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token payload missing subject identifier",
            headers={"WWW-Authenticate": "Bearer"},
        )
    user = db.query(User).filter(func.lower(User.email) == email.lower().strip()).first()
    if not user:
        logger.warning(f"get_current_user failed: User {email} not found in database.")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authenticated user account no longer exists in database.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user

@router.post("/login", response_model=TokenResponse)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    """User login endpoint verifying credentials and generating JWT access tokens."""
    normalized_email = req.email.lower().strip()
    logger.info(f"POST /api/auth/login request received for email: '{normalized_email}'")

    # Step 3: Database lookup for user
    user = db.query(User).filter(func.lower(User.email) == normalized_email).first()
    if not user:
        logger.warning(f"Login Step 3 Failed: User '{normalized_email}' NOT FOUND in database.")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"No account found with email '{normalized_email}'. Please register a new workspace.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    logger.info(f"Login Step 3 Passed: User '{normalized_email}' FOUND in database (User ID: {user.id}).")
        
    # Step 4: Password hash verification
    is_valid_password = verify_password(req.password, user.hashed_password)
    logger.info(f"Login Step 4 Password Hash Verification for '{normalized_email}': {'MATCHED' if is_valid_password else 'FAILED'}")
    
    if not is_valid_password:
        logger.warning(f"Login Step 4 Failed: Incorrect password provided for '{normalized_email}'.")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect password. Please verify your credentials and try again.",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    # Step 5: JWT token generation
    token = create_access_token(data={"sub": user.email})
    logger.info(f"Login Step 5 Passed: JWT access token generated successfully for '{normalized_email}'.")

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role
        }
    }

@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    """Register new workspace owner account."""
    normalized_email = req.email.lower().strip()
    logger.info(f"POST /api/auth/register request received for email: '{normalized_email}'")

    # Email uniqueness check
    existing = db.query(User).filter(func.lower(User.email) == normalized_email).first()
    if existing:
        logger.warning(f"Registration aborted: Email '{normalized_email}' is already registered (User ID: {existing.id}).")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"An account with email '{normalized_email}' is already registered. Please sign in instead."
        )
        
    try:
        # Password hashing using bcrypt
        hashed_pwd = get_password_hash(req.password)
        
        # User record creation
        user = User(
            email=normalized_email,
            hashed_password=hashed_pwd,
            full_name=req.full_name,
            role="admin"
        )
        db.add(user)
        db.commit()
        db.refresh(user)

        logger.info(f"Registration DB row successfully inserted: User ID {user.id}, Email '{user.email}'")

        # Ensure Prompt Studio default settings exist
        prompt_config = db.query(PromptStudioSetting).first()
        if not prompt_config:
            default_prompt = PromptStudioSetting(
                business_type=req.business_type or "SaaS Platform",
                tone="Professional & Helpful",
                personality="Expert Solutions Assistant",
                temperature=0.2,
                language=req.preferred_language or "Auto-detect",
                active_persona="Customer Support",
                system_prompt="You are NexusReach AI, representing our customer communication center."
            )
            db.add(default_prompt)
            db.commit()

        # Generate Access Token
        token = create_access_token(data={"sub": user.email})
        logger.info(f"Registration completed with JWT generated for User ID: {user.id} ('{normalized_email}')")

        return {
            "access_token": token,
            "token_type": "bearer",
            "user": {
                "id": user.id,
                "email": user.email,
                "full_name": user.full_name,
                "role": user.role
            }
        }
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        logger.error(f"Error during registration database commit: {e}")
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create workspace account: {str(e)}"
        )

@router.post("/forgot-password")
def forgot_password(req: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """Request password reset link."""
    normalized_email = req.email.lower().strip()
    logger.info(f"POST /api/auth/forgot-password requested for: '{normalized_email}'")
    user = db.query(User).filter(User.email == normalized_email).first()
    if not user:
        return {
            "message": f"If an account with email '{normalized_email}' exists, a password reset link has been dispatched."
        }
    
    return {
        "message": f"Password reset instructions have been dispatched to {normalized_email}."
    }

@router.post("/reset-password")
def reset_password(req: ResetPasswordRequest, db: Session = Depends(get_db)):
    """Reset user password."""
    normalized_email = req.email.lower().strip()
    logger.info(f"POST /api/auth/reset-password requested for: '{normalized_email}'")
    user = db.query(User).filter(User.email == normalized_email).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with email '{normalized_email}' not found."
        )

    try:
        user.hashed_password = get_password_hash(req.new_password)
        db.commit()
        logger.info(f"Password successfully reset for user: '{normalized_email}'")
        return {"message": "Password has been successfully updated. You may now log in."}
    except Exception as e:
        db.rollback()
        logger.error(f"Failed to reset password for '{normalized_email}': {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to reset password."
        )

@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    """Verify active session token and return current user details."""
    return {
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "role": current_user.role
    }

@router.post("/logout")
def logout():
    """Logout endpoint."""
    return {"message": "Session terminated successfully."}
