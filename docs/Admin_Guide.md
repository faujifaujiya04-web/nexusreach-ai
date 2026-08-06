# Administrator Administration Guide

This guide details advanced developer and admin configurations.

---

## 📋 Kanban CRM Pipeline
Admins manage leads qualified by AI Sales agents in the **Leads CRM** view:
- **Columns**: Leads migrate across `New`, `Contacted`, `Qualified`, `Proposal`, `Won`, and `Lost` columns.
- **Won Celebrations**: Dragging any lead into the **Won** column triggers a confetti shower on the screen.
- **Lead Metadata**: Hovering or clicking on cards reveals extracted company names, email addresses, and estimated financial deal values.

---

## 🗃️ Vector RAG FAQ Uploads
To add custom business rules to the AI Support agent:
1. Navigate to the **Document RAG** screen.
2. Select a `.txt` file containing your business policies, FAQs, or refund guides.
3. Click **Upload Document**.
4. The server chunks the content, processes embeddings, and registers it into the RAG vector search index. Subsequent support queries will cite this file.

---

## 🤖 Prompt Studio Customization
To refine agent instructions:
1. Navigate to the **Prompt Studio** screen.
2. Update the system instruction fields for **Intent Classifier**, **Sales Agent**, **Support Agent**, or **Supervisor**.
3. Click **Save Prompt**. The Caspian loop uses the updated guidelines instantly.

---

## 🧪 Simulation Engine & Judge Mode
NexusReach includes built-in telemetry tools for verification:
- **AI Simulation (Header Toggle)**: Simulates real-time inbound customer queries, dynamically populating the dashboard graphs and CRM pipeline with mock data.
- **Judge Mode (1-Click Tour)**: Automatically resets the database, launches simulators, and guides admins through the platforms views (Dashboard ➔ Inbox ➔ CRM).
