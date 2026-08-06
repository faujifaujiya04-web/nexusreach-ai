# System Architecture

This document describes the high-level system architecture and data processing lifecycle of **NexusReach AI**.

---

## 🏗️ Architectural Layers

NexusReach AI follows a decoupled Client-Server architecture designed for high availability and low latency:

```
[ Inbound Customer ] (Telegram / Email)
         │
         ▼
 ┌───────────────┐
 │  Caspian SDK  │ (CommClient Daemon Thread)
 └───────┬───────┘
         │
         ├─────────────────────────────────────────┐
         ▼                                         ▼
 ┌───────────────┐                         ┌───────────────┐
 │ SQLite DB     ├────────────────────────►│  React Client │ (WebSockets Telemetry)
 └───────────────┘                         └───────┬───────┘
                                                   │ (HTTP Requests)
                                                   ▼
                                           ┌───────────────┐
                                           │  FastAPI server│
                                           └───────┬───────┘
                                                   │
                                                   ▼
                                           ┌───────────────┐
                                           │  Gemini AI    │ (Multi-Agent Supervisor)
                                           └───────────────┘
```

---

## 📡 Message Processing Pipeline (Caspian SDK Hook)

The single Caspian `on_message` hook handles all incoming interactions. Here is the detailed sequence flow of how a message is received, processed, and responded to:

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Inbound Customer
    participant Caspian as Caspian SDK listener
    participant DB as Database
    participant Router as Gemini Intent Router
    participant RAG as Cosine RAG Vector DB
    participant Supervisor as AI Supervisor Guard
    actor Human as Human Operator

    Customer->>Caspian: Sends Message (Telegram / Email)
    Caspian->>DB: Logs raw message schema record in Thread
    Caspian->>Router: Classifies intent (Sales, Support, Appointment)
    alt Intent is Support
        Caspian->>RAG: Queries embedding vector chunks
        RAG-->>Caspian: Returns verified policy citations
    end
    Caspian->>Supervisor: Audits generated reply (Tone, Confidence)
    alt Confidence > 70% and Tone Safe
        Supervisor-->>Caspian: Approves reply
        Caspian->>Customer: Dispatches reply via Caspian SDK
    else Confidence < 70% or Upset Sentiment
        Supervisor-->>Caspian: Flags Escalation
        Caspian->>DB: Triggers Human Override Takeover
        Caspian->>Human: Flashes warning inside Chat Inbox (WS relay)
    end
```

---

## 💾 Core Infrastructure Elements

### 1. Unified Event Bus (Caspian SDK)
- Standardizes webhook formats from Telegram and SMTP Email servers.
- Manages connection states and automatically retries upon network drops.

### 2. Multi-Agent Reasoning (Google Gemini 2.0)
- Decouples task roles: Intent Classification, Sales Lead Capture, Appointment Parsing, and Supervisor auditing.
- Operates on a short-term prompt buffer history stored in SQLite threads.

### 3. Local RAG Storage (Vector DB)
- Implements TF-IDF / Cosine Similarity vector matching on text chunks to prevent hallucination during customer support inquiries.
