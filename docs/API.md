# Backend API Documentation

All routes are mounted under the base URL (e.g. `http://127.0.0.1:8000`).

---

## 🔑 Authentication Endpoints

### 1. User Login
- **Route**: `POST /api/auth/login`
- **Purpose**: Authenticates operator and returns JWT access token.
- **Request Body**:
  ```json
  {
    "username": "admin@nexusreach.ai",
    "password": "admin123"
  }
  ```
- **Response Schema (200 OK)**:
  ```json
  {
    "access_token": "jwt_token_string",
    "token_type": "bearer",
    "user": {
      "id": 1,
      "email": "admin@nexusreach.ai",
      "full_name": "Administrator"
    }
  }
  ```

### 2. User Registration
- **Route**: `POST /api/auth/register`
- **Purpose**: Registers new workspace tenants.
- **Request Body**:
  ```json
  {
    "email": "user@nexusreach.ai",
    "password": "userpassword",
    "full_name": "John Doe"
  }
  ```

---

## 📈 Analytics & Metrics

### 1. Stats Counters
- **Route**: `GET /api/analytics/stats`
- **Auth Required**: Yes (Bearer Token)
- **Response**:
  ```json
  {
    "total_conversations": 12,
    "active_conversations": 8,
    "messages_today": 84,
    "avg_response_time": 1.25,
    "leads_count": 5,
    "appointments_count": 3,
    "escalated_count": 2
  }
  ```

### 2. Analytics Chart Datasets
- **Route**: `GET /api/analytics/charts`
- **Response**: Formatted data arrays for Area, Bar, and Pie charts mapping sentiment, weekly traffic, and peak hours.

---

## 💬 Conversations & AI Assistant

### 1. List Active Chats
- **Route**: `GET /api/conversations/`
- **Auth Required**: Yes
- **Response**: List of active client threads containing sentiment scores, messages history, and human takeover flags.

### 2. Dispatch Reply
- **Route**: `POST /api/conversations/{id}/reply`
- **Request**:
  ```json
  {
    "text": "Manual operator reply here"
  }
  ```
- **Purpose**: Sends a manual reply, resets human_escalated takeover flags, and logs the message.

### 3. Assistant Prompt query
- **Route**: `POST /api/dashboard-assistant/query`
- **Request**:
  ```json
  {
    "query": "How many leads were added today?"
  }
  ```
- **Response**:
  ```json
  {
    "response": "Assistant reply based on current database metrics."
  }
  ```

---

## 📂 Vector FAQ RAG

### 1. Upload FAQ Document
- **Route**: `POST /api/documents/upload`
- **Request**: Multipart Form Data containing `file`.
- **Purpose**: Extracts text content, chunks it, maps embeddings, and indexes it into the local vector space.

---

## 🛠️ Telemetry & System Utilities

### 1. Live Uptime Diagnostics
- **Route**: `GET /api/health/`
- **Response**: Checks SQLite health, Caspian worker thread state, Gemini key validation, uptime seconds, CPU, and RAM metrics.

### 2. Demo Mode Database Seed
- **Route**: `POST /api/demo/generate`
- **Purpose**: Wipes SQLite database and seeds mock data (100+ customers, CRM leads, messages history, and appointments).

### 3. Real-Time WebSocket Relay
- **Route**: `WS /api/ws`
- **Purpose**: Real-time server telemetry channel push client.
