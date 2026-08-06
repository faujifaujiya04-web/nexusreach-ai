# Database Schema & Models

NexusReach AI uses **SQLite** in development (via `nexusreach.db`) and leverages **SQLAlchemy ORM** to coordinate transactions and cascade events.

---

## 📊 Database Relationships Diagram

```
  ┌──────────┐          ┌──────────────┐          ┌─────────────┐
  │  Users   │          │ Conversation │          │    Leads    │
  └──────────┘          └──────┬───────┘          └──────┬──────┘
                               │                         │
                               ├──────────────┐          │
                               ▼              ▼          ▼
                        ┌───────────┐   ┌─────────────────────┐
                        │  Messages │   │    Appointments     │
                        └───────────┘   └─────────────────────┘
```

---

## 🗃️ Active Schema Models

### 1. User Model (`users` table)
Stores operators authorized to monitor the SaaS workspace.
- `id` (Integer, Primary Key): Unique auto-increment key.
- `email` (String, Unique, Index): Registered email ID.
- `hashed_password` (String): Securely hashed bcrypt password string.
- `full_name` (String): Operator's profile name.
- `is_active` (Boolean): Active state flag.

### 2. Conversation Model (`conversations` table)
Represents a unified thread with a customer.
- `id` (Integer, Primary Key): Unique thread ID.
- `channel` (String): Communication channel (`telegram` or `email`).
- `external_contact_id` (String): Client ID (e.g. Telegram chat ID or email address).
- `customer_name` (String): Customer name.
- `sentiment_score` (Float): AI-evaluated conversation sentiment (range: `-1.0` to `1.0`).
- `human_escalated` (Boolean): Flag representing active human override.
- `created_at` / `updated_at` (DateTime): Audits.

### 3. Message Model (`messages` table)
Logs individual communication entries in a conversation.
- `id` (Integer, Primary Key): Unique message ID.
- `conversation_id` (Integer, Foreign Key): Links to `conversations.id`.
- `sender` (String): Identifies sender (`user`, `assistant`, or `customer`).
- `text` (String): Message text.
- `ai_thinking` (String): Logs the multi-agent stepper reasoning steps for transparency.
- `confidence_score` (Float): AI Supervisor validation rating.
- `sentiment` (String): Sentiment tag (`Positive`, `Neutral`, `Negative`).
- `created_at` (DateTime).

### 4. Lead Model (`leads` table)
Qualified sales pipeline cards synced directly to the CRM board.
- `id` (Integer, Primary Key)
- `conversation_id` (Integer, Foreign Key): Links to `conversations.id`.
- `company` (String): Extracted client company.
- `contact_email` (String)
- `pipeline_stage` (String): Drag-and-drop stage (`New`, `Contacted`, `Qualified`, `Proposal`, `Won`, `Lost`).
- `deal_value` (Float): Financial value of the prospect lead.
- `summary` (String): AI-generated conversation summary.

### 5. Appointment Model (`appointments` table)
Tracks meetings scheduled by the booking agent.
- `id` (Integer, Primary Key)
- `conversation_id` (Integer, Foreign Key)
- `client_name` (String)
- `meeting_time` (DateTime): Calculated timestamp for Google/Microsoft calendars.
- `notes` (String)
