import os
import re
import base64
from typing import Optional
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from backend.utils.logger import setup_logger

logger = setup_logger("utils_encryption")

def _derive_fernet_key() -> bytes:
    """
    Derive a valid 32-byte url-safe base64 Fernet key.
    Uses ENCRYPTION_KEY env var if provided, otherwise derives deterministically
    from JWT_SECRET to guarantee persistence across process restarts.
    """
    raw_key = os.getenv("ENCRYPTION_KEY", os.getenv("JWT_SECRET", "nexusreach-ai-enterprise-secret-key-2026"))
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=b"nexusreach_salt_2026",
        iterations=100000,
    )
    derived = base64.urlsafe_b64encode(kdf.derive(raw_key.encode()))
    return derived

try:
    _fernet = Fernet(_derive_fernet_key())
except Exception as e:
    logger.error(f"Failed initializing Fernet cipher: {e}")
    # Fallback Fernet key
    _fallback_key = Fernet.generate_key()
    _fernet = Fernet(_fallback_key)

def encrypt_val(plaintext: Optional[str]) -> Optional[str]:
    """Encrypt a string value using AES-256 Fernet."""
    if not plaintext or not isinstance(plaintext, str):
        return plaintext
    # Prevent double-encryption
    if plaintext.startswith("ENC:"):
        return plaintext
    try:
        token = _fernet.encrypt(plaintext.encode("utf-8")).decode("utf-8")
        return f"ENC:{token}"
    except Exception as e:
        logger.error(f"Encryption failed for value: {e}")
        return plaintext

def decrypt_val(ciphertext: Optional[str]) -> Optional[str]:
    """Decrypt an AES-256 Fernet encrypted token string."""
    if not ciphertext or not isinstance(ciphertext, str):
        return ciphertext
    if not ciphertext.startswith("ENC:"):
        return ciphertext
    token = ciphertext[4:]
    try:
        decrypted = _fernet.decrypt(token.encode("utf-8")).decode("utf-8")
        return decrypted
    except Exception as e:
        logger.error(f"Decryption failed: {e}")
        return ciphertext

def mask_pii(val: Optional[str], pii_type: str = "auto") -> Optional[str]:
    """Mask sensitive values for enterprise UI display and response serialization."""
    if not val or not isinstance(val, str):
        return val
    
    # If encrypted, decrypt first for masking display
    clean_val = decrypt_val(val)
    if not clean_val:
        return val

    # Auto-detect PII type if auto
    if pii_type == "auto":
        if "@" in clean_val and "." in clean_val:
            pii_type = "email"
        elif clean_val.startswith("+") or clean_val.replace("-", "").replace(" ", "").isdigit():
            pii_type = "phone"
        elif clean_val.startswith("AIza") or clean_val.startswith("comm_") or clean_val.startswith("caspian_") or clean_val.startswith("sk_"):
            pii_type = "api_key"
        elif clean_val.startswith("eyJ"):
            pii_type = "jwt"
        else:
            pii_type = "text"

    if pii_type == "email":
        parts = clean_val.split("@")
        if len(parts) == 2:
            name, domain = parts
            masked_name = name[0] + "******" if len(name) > 1 else name + "******"
            return f"{masked_name}@{domain}"
        return clean_val

    if pii_type == "phone":
        clean_num = clean_val.strip()
        if len(clean_num) > 6:
            prefix = clean_num[:3]
            suffix = clean_num[-4:]
            return f"{prefix} ******{suffix}"
        return clean_num[:2] + "******"

    if pii_type == "api_key":
        if len(clean_val) > 8:
            return f"{clean_val[:4]}****************"
        return "****************"

    if pii_type == "jwt":
        return "eyJh****************"

    if pii_type == "text":
        if len(clean_val) > 4:
            return clean_val[:2] + "******" + clean_val[-2:]
        return "******"

    return clean_val
