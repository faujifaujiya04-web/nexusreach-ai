import os
import sys
import unittest

# Ensure parent directory is on sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from fastapi.testclient import TestClient
from backend.main import app
from backend.database.seed import seed_db
from backend.utils.encryption import encrypt_val, decrypt_val, mask_pii

client = TestClient(app)

class TestSecurityAndEncryption(unittest.TestCase):
    
    @classmethod
    def setUpClass(cls):
        seed_db()
        # Obtain auth bearer token
        res = client.post("/api/auth/login", json={
            "email": "admin@nexusreach.ai",
            "password": "admin123"
        })
        cls.token = res.json()["access_token"]
        cls.headers = {"Authorization": f"Bearer {cls.token}"}

    def test_01_aes256_encryption_decryption(self):
        """Verify AES-256 Fernet encryption and decryption."""
        original = "john.doe.enterprise@nexusreach.ai"
        encrypted = encrypt_val(original)
        self.assertTrue(encrypted.startswith("ENC:"))
        self.assertNotEqual(original, encrypted)
        
        decrypted = decrypt_val(encrypted)
        self.assertEqual(original, decrypted)

    def test_02_pii_masking_utility(self):
        """Verify PII masking functions format values correctly for enterprise UI."""
        email_masked = mask_pii("john.doe@gmail.com", "email")
        self.assertTrue(email_masked.startswith("j******@gmail.com"))
        
        phone_masked = mask_pii("+91 9876543210", "phone")
        self.assertIn("******", phone_masked)
        
        api_key_masked = mask_pii("AIzaSyD_49201948102938", "api_key")
        self.assertTrue(api_key_masked.startswith("AIza****************"))

    def test_03_security_status_endpoint(self):
        """Verify GET /api/security/status returns AES-256 status details."""
        res = client.get("/api/security/status", headers=self.headers)
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertTrue(data.get("encryption_enabled"))
        self.assertEqual(data.get("algorithm"), "AES-256-Fernet")
        self.assertIn("User Passwords (Bcrypt)", data.get("encrypted_fields", []))

    def test_04_security_sessions_and_revoke(self):
        """Verify GET /api/security/sessions and session revocation."""
        res = client.get("/api/security/sessions", headers=self.headers)
        self.assertEqual(res.status_code, 200)
        self.assertIsInstance(res.json(), list)
        
        revoke_res = client.post("/api/security/sessions/SESS-902/revoke", headers=self.headers)
        self.assertEqual(revoke_res.status_code, 200)

    def test_05_security_keys_create_and_revoke(self):
        """Verify POST /api/security/keys creates AES-256 encrypted key."""
        create_res = client.post("/api/security/keys", json={"name": "Audit Test API Key"}, headers=self.headers)
        self.assertEqual(create_res.status_code, 200)
        data = create_res.json()
        self.assertEqual(data.get("name"), "Audit Test API Key")
        self.assertIn("key_mask", data)
        
        key_id = data["id"]
        del_res = client.delete(f"/api/security/keys/{key_id}", headers=self.headers)
        self.assertEqual(del_res.status_code, 200)

    def test_06_security_headers_endpoint(self):
        """Verify GET /api/security/headers returns security rules."""
        res = client.get("/api/security/headers", headers=self.headers)
        self.assertEqual(res.status_code, 200)
        headers_list = res.json()
        self.assertTrue(any("Strict-Transport-Security" in h["name"] for h in headers_list))

    def test_07_health_expanded_telemetry(self):
        """Verify GET /api/health returns expanded hardware, network, and security metrics."""
        res = client.get("/api/health/", headers=self.headers)
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("database", data)
        self.assertIn("latency_ms", data["database"])
        self.assertIn("api_gateway", data)
        self.assertIn("background_queue", data)
        self.assertIn("security", data)

    def test_08_analytics_traces_and_simulation(self):
        """Verify GET /api/analytics/traces and POST /api/analytics/traces/simulate."""
        traces_res = client.get("/api/analytics/traces", headers=self.headers)
        self.assertEqual(traces_res.status_code, 200)
        self.assertIsInstance(traces_res.json(), list)
        
        sim_res = client.post("/api/analytics/traces/simulate", json={"query": "Test SLA inquiry"}, headers=self.headers)
        self.assertEqual(sim_res.status_code, 200)
        sim_data = sim_res.json()
        self.assertIn("request_id", sim_data)
        self.assertEqual(sim_data["customer_message"], "Test SLA inquiry")

if __name__ == "__main__":
    unittest.main()
