import os
import sys
import unittest
import json

# Ensure parent directory is on sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from fastapi.testclient import TestClient
from backend.main import app
from backend.database.seed import seed_db

client = TestClient(app)

class TestAllEndpoints(unittest.TestCase):
    
    @classmethod
    def setUpClass(cls):
        seed_db()
        # Login to obtain Bearer token for protected routes
        res = client.post("/api/auth/login", json={
            "email": "admin@nexusreach.ai",
            "password": "admin123"
        })
        cls.token = res.json()["access_token"]
        cls.headers = {"Authorization": f"Bearer {cls.token}"}

    def test_01_health_endpoint(self):
        res = client.get("/api/health/", headers=self.headers)
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("overall_status", data)

    def test_02_analytics_stats(self):
        res = client.get("/api/analytics/stats", headers=self.headers)
        self.assertEqual(res.status_code, 200)

    def test_03_conversations_list(self):
        res = client.get("/api/conversations/", headers=self.headers)
        self.assertEqual(res.status_code, 200)
        self.assertIsInstance(res.json(), list)

    def test_04_leads_list(self):
        res = client.get("/api/leads/", headers=self.headers)
        self.assertEqual(res.status_code, 200)
        self.assertIsInstance(res.json(), list)

    def test_05_appointments_list(self):
        res = client.get("/api/appointments/", headers=self.headers)
        self.assertEqual(res.status_code, 200)

    def test_06_prompt_settings_get(self):
        res = client.get("/api/settings/", headers=self.headers)
        self.assertEqual(res.status_code, 200)

    def test_07_documents_list(self):
        res = client.get("/api/documents/", headers=self.headers)
        self.assertEqual(res.status_code, 200)

    def test_08_notifications_list(self):
        res = client.get("/api/notifications/", headers=self.headers)
        self.assertEqual(res.status_code, 200)

    def test_09_learning_corrections_list(self):
        res = client.get("/api/learning/corrections", headers=self.headers)
        self.assertEqual(res.status_code, 200)

    def test_10_executive_insights(self):
        res = client.get("/api/executive-insights/", headers=self.headers)
        self.assertEqual(res.status_code, 200)

    def test_11_demo_seeder_trigger(self):
        res = client.post("/api/demo/generate", headers=self.headers)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json().get("status"), "success")

    def test_12_demo_simulator_toggle(self):
        res = client.post("/api/demo/simulate?active=true", headers=self.headers)
        self.assertEqual(res.status_code, 200)

    def test_13_dashboard_assistant_query(self):
        res = client.post("/api/dashboard-assistant/query", json={"query": "Show dashboard metrics summary"}, headers=self.headers)
        self.assertEqual(res.status_code, 200)

if __name__ == "__main__":
    unittest.main()
