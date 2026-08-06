import os
import sys
import unittest

# Ensure parent directory is on sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from fastapi.testclient import TestClient
from backend.main import app
from backend.database.seed import seed_db
from backend.services.gemini_service import run_dashboard_assistant, classify_and_generate_demo_response

client = TestClient(app)

class TestDashboardAssistant(unittest.TestCase):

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
        
        cls.mock_summary = {
            "total_conversations": 150,
            "active_conversations": 42,
            "messages_today": 89,
            "qualified_leads": 25,
            "hot_leads": 10,
            "warm_leads": 15,
            "scheduled_appointments": 8,
            "escalated_conversations": 2
        }

    def test_01_category_greetings(self):
        resp, cat = classify_and_generate_demo_response("Hello there!", self.mock_summary)
        self.assertEqual(cat, "Greetings")
        self.assertIn("NexusReach Intelligence Assistant", resp)

    def test_02_category_help(self):
        resp, cat = classify_and_generate_demo_response("What can you do?", self.mock_summary)
        self.assertEqual(cat, "Help")
        self.assertIn("Leads", resp)

    def test_03_category_revenue(self):
        resp, cat = classify_and_generate_demo_response("What is our MRR and revenue?", self.mock_summary)
        self.assertEqual(cat, "Revenue")
        self.assertIn("184,500", resp)

    def test_04_category_leads(self):
        resp, cat = classify_and_generate_demo_response("How many qualified leads today?", self.mock_summary)
        self.assertEqual(cat, "Leads")
        self.assertIn("25 qualified CRM leads", resp)

    def test_05_category_appointments(self):
        resp, cat = classify_and_generate_demo_response("Show me scheduled meetings", self.mock_summary)
        self.assertEqual(cat, "Appointments")
        self.assertIn("8 scheduled appointments", resp)

    def test_06_category_conversations(self):
        resp, cat = classify_and_generate_demo_response("How many active conversations do we have?", self.mock_summary)
        self.assertEqual(cat, "Conversations")
        self.assertIn("89 messages logged today", resp)

    def test_07_category_ai_health(self):
        resp, cat = classify_and_generate_demo_response("What is the system uptime and health status?", self.mock_summary)
        self.assertEqual(cat, "AI Health")
        self.assertIn("optimal (GREEN)", resp)

    def test_08_category_security(self):
        resp, cat = classify_and_generate_demo_response("Is our customer data secure with encryption?", self.mock_summary)
        self.assertEqual(cat, "Security")
        self.assertIn("AES-256-Fernet", resp)

    def test_09_category_general_platform(self):
        resp, cat = classify_and_generate_demo_response("What is NexusReach AI?", self.mock_summary)
        self.assertEqual(cat, "General platform questions")
        self.assertIn("Faujiya H", resp)

    def test_10_category_analytics(self):
        resp, cat = classify_and_generate_demo_response("Show me analytics summary metrics", self.mock_summary)
        self.assertEqual(cat, "Analytics")
        self.assertIn("Dashboard Telemetry Overview", resp)

    def test_11_category_unknown(self):
        resp, cat = classify_and_generate_demo_response("Tell me quantum physics theory", self.mock_summary)
        self.assertEqual(cat, "Unknown questions")
        self.assertIn("Currently in Demo Mode", resp)

    def test_12_structured_metadata(self):
        # Force DEMO_MODE for deterministic local metadata test
        os.environ["DEMO_MODE"] = "true"
        try:
            res = run_dashboard_assistant("What is NexusReach AI?", self.mock_summary)
            self.assertIn("source", res)
            self.assertIn("mode", res)
            self.assertIn("request_id", res)
            self.assertIn("latency_ms", res)
            self.assertIn("confidence", res)
            self.assertIn("timestamp", res)
            self.assertTrue(res["request_id"].startswith("req_"))
            self.assertEqual(res["mode"], "Demo Mode")
        finally:
            os.environ.pop("DEMO_MODE", None)

    def test_13_api_endpoint_query(self):
        res = client.post("/api/dashboard-assistant/query", json={"query": "Show revenue status"}, headers=self.headers)
        self.assertEqual(res.status_code, 200)
        data = res.json()
        self.assertIn("query", data)
        self.assertIn("response", data)
        self.assertIn("source", data)
        self.assertIn("mode", data)
        self.assertIn("request_id", data)
        self.assertIn("latency_ms", data)
        self.assertIn("confidence", data)
        self.assertIn("timestamp", data)
        self.assertEqual(data["query"], "Show revenue status")
        self.assertIn("184,500", data["response"])

if __name__ == "__main__":
    unittest.main()
