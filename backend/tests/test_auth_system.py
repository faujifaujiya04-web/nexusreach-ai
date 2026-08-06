import os
import sys
import unittest

# Ensure parent directory is on sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from fastapi.testclient import TestClient
from backend.main import app
from backend.database.seed import seed_db
from backend.database.connection import SessionLocal
from backend.models.db_models import User

client = TestClient(app)

class TestAuthSystem(unittest.TestCase):
    
    @classmethod
    def setUpClass(cls):
        seed_db()

    def test_01_admin_login_success(self):
        """Verify demo administrator (admin@nexusreach.ai / admin123) login works."""
        res = client.post("/api/auth/login", json={
            "email": "admin@nexusreach.ai",
            "password": "admin123"
        })
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("access_token", data)
        self.assertEqual(data["user"]["email"], "admin@nexusreach.ai")

    def test_02_register_new_user_db_row_verification(self):
        """Verify registering a brand-new user creates account, workspace, and inserts row in DB."""
        import uuid
        test_email = f"audit.user.{uuid.uuid4().hex[:6]}@nexusreach.ai"
        res = client.post("/api/auth/register", json={
            "email": test_email,
            "password": "AuditSecurePassword123!",
            "full_name": "Audit User",
            "company_name": "Nexus Audit Inc",
            "business_type": "saas",
            "country": "United States",
            "timezone": "UTC-05:00",
            "preferred_language": "en"
        })
        self.assertEqual(res.status_code, 201)
        data = res.json()
        self.assertIn("access_token", data)
        self.assertEqual(data["user"]["email"], test_email)

        # Direct DB verification
        db = SessionLocal()
        db_user = db.query(User).filter(User.email == test_email).first()
        db.close()
        self.assertIsNotNone(db_user)
        self.assertEqual(db_user.email, test_email)

    def test_03_register_duplicate_email_fails(self):
        """Verify attempting to re-register an existing email returns 400 Bad Request."""
        test_email = "audit.user.new@nexusreach.ai"
        res = client.post("/api/auth/register", json={
            "email": test_email,
            "password": "AuditSecurePassword123!",
            "full_name": "Audit User Duplicate"
        })
        self.assertEqual(res.status_code, 400)
        self.assertIn("already registered", res.json()["detail"].lower())

    def test_04_new_user_login_success(self):
        """Verify logging in with newly created user credentials works cleanly."""
        res = client.post("/api/auth/login", json={
            "email": "audit.user.new@nexusreach.ai",
            "password": "AuditSecurePassword123!"
        })
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("access_token", data)

    def test_05_login_invalid_email(self):
        """Verify logging in with non-existent email returns clear 401 error."""
        res = client.post("/api/auth/login", json={
            "email": "nonexistent.user.xyz@nexusreach.ai",
            "password": "Password123!"
        })
        self.assertEqual(res.status_code, 401)
        self.assertIn("no account found", res.json()["detail"].lower())

    def test_06_login_incorrect_password(self):
        """Verify logging in with incorrect password returns clear 401 error."""
        res = client.post("/api/auth/login", json={
            "email": "admin@nexusreach.ai",
            "password": "wrong_password_123"
        })
        self.assertEqual(res.status_code, 401)
        self.assertIn("incorrect password", res.json()["detail"].lower())

    def test_07_get_me_protected_route(self):
        """Verify GET /api/auth/me returns current user details with valid token."""
        login_res = client.post("/api/auth/login", json={
            "email": "admin@nexusreach.ai",
            "password": "admin123"
        })
        token = login_res.json()["access_token"]

        me_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
        self.assertEqual(me_res.status_code, 200)
        self.assertEqual(me_res.json()["email"], "admin@nexusreach.ai")

    def test_08_logout(self):
        """Verify POST /api/auth/logout returns success message."""
        logout_res = client.post("/api/auth/logout")
        self.assertEqual(logout_res.status_code, 200)

if __name__ == "__main__":
    unittest.main()
