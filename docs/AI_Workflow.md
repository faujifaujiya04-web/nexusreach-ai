# AI Workflow & Multi-Agent Architecture

NexusReach AI leverages the **Google Gemini 2.0 API** (`gemini-2.0-flash`) as the core reasoning engine. Rather than relying on a single monolith prompt, the system decouples agent responsibilities.

---

## 🤖 The Multi-Agent Pipeline

Here is the operational role of each agent in the loop:

### 1. Intent Router Agent
- **Role**: Parses incoming text and classifies customer intent into one of four states:
  - `sales`: Client expresses interest in purchasing, pricing, or custom features.
  - `support`: Client asks questions about policies, guides, or instructions.
  - `appointment`: Client requests a calendar booking, call, or meeting.
  - `escalate`: Client expresses frustration or demands to talk to a human.

### 2. Conversation Memory Agent
- **Role**: Manages short-term state.
- **Implementation**: Aggregates the last 3 messages into the active prompt buffer and appends summary indexes of past chats to preserve long-term context without blowing the token limits.

### 3. Cosine RAG Vector Agent
- **Role**: Resolves queries when the intent is `support`.
- **Implementation**:
  - Encodes the customer query.
  - Queries local document chunks using Cosine Similarity.
  - Returns verified passages and policy citations, instructing the agent to reply *only* using the fetched context to prevent hallucinations.

### 4. Sales & Lead Extraction Agent
- **Role**: Runs when the intent is `sales`.
- **Implementation**: Extracts lead parameters:
  - Company name.
  - Primary email.
  - Estimated deal value (numeric).
  - Syncs the result directly into the SQLite `leads` schema, firing a WebSocket message to render a new CRM Kanban card in the frontend layout.

### 5. Appointment Booking Agent
- **Role**: Runs when the intent is `appointment`.
- **Implementation**: Extracts dates and times from phrases (e.g. *"let's meet tomorrow at 3pm"*), normalizes them to BCP-47 ISO strings, and books them in the `appointments` catalog.

### 6. AI Supervisor (Safety Gate)
- **Role**: Audits every AI-generated response before dispatch.
- **Implementation**:
  - Scores response confidence (`0-100%`) based on input compatibility.
  - Reviews content for aggressive or prohibited language.
  - **Takeover Trigger**: If the confidence index is `< 70%`, or negative sentiment is flagged, the Supervisor stops dispatch and toggles `human_escalated = True` on the conversation.
