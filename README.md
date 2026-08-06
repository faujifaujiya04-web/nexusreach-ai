# <div align="center">🌌 NexusReach AI</div>

<div align="center">
  <img src="https://img.shields.io/badge/Caspian%20SDK-16%20Relays%20Grid-blueviolet?style=for-the-badge&logo=connection-share" alt="Caspian SDK Badge" />
  <img src="https://img.shields.io/badge/Google%20Gemini%202.0-Multi--Agent-orange?style=for-the-badge&logo=google-gemini" alt="Gemini Badge" />
  <img src="https://img.shields.io/badge/Decision%20Center-19--Stage%20Pipeline-cyan?style=for-the-badge&logo=cpu" alt="Decision Center Badge" />
  <img src="https://img.shields.io/badge/Voice%20AI-22%20Languages-emerald?style=for-the-badge&logo=microphone" alt="Voice AI Badge" />
  <img src="https://img.shields.io/badge/React%2019-Vite%20Client-blue?style=for-the-badge&logo=react" alt="React Badge" />
  <img src="https://img.shields.io/badge/FastAPI-ASGI%20Web%20API-emerald?style=for-the-badge&logo=fastapi" alt="FastAPI Badge" />
  <img src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge" alt="License Badge" />
</div>

<br />

<div align="center">
  <h3><i>"One AI Agent. Every Channel. Every Customer."</i></h3>
  <p>
    <b>NexusReach AI</b> is a world-class, production-ready Enterprise AI Customer Communication Platform comparable to OpenAI, Intercom, Salesforce, Zendesk, Vercel, and Linear. Powered by the <b>Caspian SDK</b> and <b>Google Gemini 2.0</b>, it unifies client threads across <b>16 communication channels</b> into an automated multi-agent pipeline with real-time AI decision explainability, process replay, and voice AI speech synthesis.
  </p>
</div>

---

## 📖 Table of Contents
1. [Project Overview](#-project-overview)
2. [Enterprise SaaS Architecture & Features](#-enterprise-saas-architecture--features)
3. [Live 19-Stage AI Decision Center](#-live-19-stage-ai-decision-center)
4. [Voice AI & AI Replay Simulator](#-voice-ai--ai-replay-simulator)
5. [System Architecture Diagram](#-system-architecture-diagram)
6. [Tech Stack](#-tech-stack)
7. [Documentation Directory (`docs/`)](#-documentation-directory-docs)
8. [Installation & Setup](#-installation--setup)
9. [API Endpoint Overview](#-api-endpoint-overview)
10. [Hackathon Judge Mode & Demo Data](#-hackathon-judge-mode--demo-data)
11. [License & Author](#-license--author)

---

## 🌌 Project Overview

Fragmented communication across email, messaging apps, and custom webhooks leads to lost sales opportunities and high response latencies. **NexusReach AI** solves this by offering an enterprise multi-channel relay grid that intercepts inbound queries through the **Caspian SDK**, classifies intent via **Gemini Multi-Agent Logic**, retrieves contextual memories and RAG policy vectors, and automatically qualifies leads or books appointments with 0% hallucination supervisor checks.

---

## ⚡ Enterprise SaaS Architecture & Features

- **Workspace Registration & Custom Authentication**: Users can create free enterprise workspaces with customized company details, business types, countries, timezones, default language, and password strength indicators.
- **16 Connected Channel Relays**: Native support for Gmail, Outlook, SMTP, Telegram, WhatsApp Business, Facebook Messenger, Instagram DMs, X (Twitter), LinkedIn, Slack, Discord, Microsoft Teams, SMS, Web Chat, Contact Forms, and Caspian SDK webhooks.
- **Explain AI Side Drawer**: Deep telemetry inspection for every AI response showing Router Intent, Sentiment, Confidence score, RAG PDF citations, Agent selection, Supervisor verdict, estimated execution cost, and alternative answers.
- **AI Replay Simulator**: 13-step animated playback of the complete AI decision process for any completed conversation with 1x, 2x, and 4x speed controls.
- **Voice AI Speech Assistant**: Speech-to-Text inputs and Text-to-Speech audio playback supporting 22 global languages.
- **Runtime i18n Language Switching**: Instant language switching across all pages with zero reload requirement and RTL layout adaptation for Arabic and Urdu.
- **Automated Judge Mode**: 1-click 8-step guided walkthrough tour for hackathon evaluations.

---

## 🧠 Live 19-Stage AI Decision Center

The `/decision-center` dashboard visualizes the complete execution pipeline for every inbound message:

```
📩 Message Received -> 🌐 Platform Detection -> 🌍 Language Detection -> 😊 Sentiment Analysis 
-> 🧠 Intent Detection -> 💾 Memory Retrieval -> 👤 Customer Profile Lookup -> 📚 Knowledge Base Search 
-> 🔎 RAG Matching -> 💼 Lead Qualification -> 📅 Appointment Detection -> 🤖 Specialist Agent 
-> ✨ Gemini Response Generation -> 🛡 Supervisor Validation -> 📊 Confidence Score -> 💰 Token Usage 
-> ⏱ Response Time -> 📤 Sending Reply -> ✅ Delivered
```

---

## 🎙️ Voice AI & AI Replay Simulator

- **Voice AI Modal**: Real-time microphone listening, animated audio waveform, Web Speech API speech-to-text, and TTS voice response in 22 languages (English, Tamil, Hindi, Malayalam, Telugu, Kannada, Urdu, Arabic, French, Spanish, German, Portuguese, Italian, Japanese, Chinese, Korean, Russian, Turkish, Thai, Vietnamese, Indonesian, Malay).
- **AI Process Replay**: Step through the 13-node execution chain for past chat threads to analyze exact AI routing logic.

---

## 🏗️ System Architecture Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Inbound Customer
    participant Caspian as Caspian SDK Relay (16 Relays)
    participant Router as Gemini Intent Router
    participant Memory as Vector Memory DB
    participant RAG as Cosine RAG PDF Store
    participant Supervisor as AI Supervisor Guard
    actor Human as Human Operator

    Customer->>Caspian: Sends Message (Telegram / Email / WhatsApp / Web)
    Caspian->>Router: Runs 19-Stage Pipeline (Language, Sentiment, Intent)
    Router->>Memory: Pulls past user memory summaries
    Router->>RAG: Queries vector embeddings for policy citations
    Router->>Supervisor: Evaluates response draft against 0% Hallucination Index
    alt Confidence >= 70% and Approved
        Supervisor-->>Caspian: Approves generated reply
        Caspian->>Customer: Dispatches reply via Caspian SDK Webhook
    else Confidence < 70% or Negative Sentiment
        Supervisor-->>Human: Escalates to Human Takeover Mode
        Human->>Customer: Dispatches manual override answer
    end
```

---

## 🛠️ Tech Stack

- **Backend**: Python 3.11, FastAPI (ASGI web framework), SQLAlchemy ORM, SQLite database (`nexusreach.db`).
- **Frontend**: React 19, Vite, Tailwind CSS, Framer Motion, Recharts, Three.js / React Three Fiber, react-i18next (17 languages).
- **Relays & AI**: Caspian SDK (Unified Webhook Relays), Google Gemini 2.0 (`gemini-2.0-flash`, `text-embedding-004`).

---

## 📚 Documentation Directory (`docs/`)

Complete documentation is available inside the `docs/` directory:
- [docs/Architecture.md](file:///c:/Users/fauji/Desktop/NexusReachAI/docs/Architecture.md) — System Architecture & Data Flow
- [docs/API.md](file:///c:/Users/fauji/Desktop/NexusReachAI/docs/API.md) — Complete REST & WebSocket API Specification
- [docs/Database.md](file:///c:/Users/fauji/Desktop/NexusReachAI/docs/Database.md) — Database Schema & Models
- [docs/AI_Workflow.md](file:///c:/Users/fauji/Desktop/NexusReachAI/docs/AI_Workflow.md) — Gemini Multi-Agent & RAG Logic
- [docs/Installation.md](file:///c:/Users/fauji/Desktop/NexusReachAI/docs/Installation.md) — Local Development Setup
- [docs/Deployment.md](file:///c:/Users/fauji/Desktop/NexusReachAI/docs/Deployment.md) — Production Deployment Guide
- [docs/User_Guide.md](file:///c:/Users/fauji/Desktop/NexusReachAI/docs/User_Guide.md) — User Manual & Onboarding
- [docs/Admin_Guide.md](file:///c:/Users/fauji/Desktop/NexusReachAI/docs/Admin_Guide.md) — Administrator & Role Management
- [docs/Troubleshooting.md](file:///c:/Users/fauji/Desktop/NexusReachAI/docs/Troubleshooting.md) — Troubleshooting Common Issues
- [docs/Project_Structure.md](file:///c:/Users/fauji/Desktop/NexusReachAI/docs/Project_Structure.md) — Code Repository Layout
- [docs/Production_Checklist.md](file:///c:/Users/fauji/Desktop/NexusReachAI/docs/Production_Checklist.md) — Pre-Launch Verification Checklist

---

## 🚀 Installation & Setup

### 1. Backend Server Setup
```bash
cd backend
.\venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn backend.main:app --reload
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## 🏆 Hackathon Judge Mode & Demo Data

- **Judge Mode**: Click the **Judge Mode** button in the dashboard header to run an automated 8-step walkthrough across all platform features.
- **Demo Seeder**: Click **Demo Mode** to populate 100+ customers, 1000+ chats, 100+ qualified leads, and 50+ calendar appointments instantly.

---

## 📄 License & Author

**NexusReach AI** is distributed under the **MIT License**.

**Author**: Faujiya H
- **Email**: [faujifaujiya04@gmail.com](mailto:faujifaujiya04@gmail.com)
- **GitHub**: [github.com/faujifaujiya04-web](https://github.com/faujifaujiya04-web)
- **LinkedIn**: [linkedin.com/in/faujiya-h-35b70b32a/](https://www.linkedin.com/in/faujiya-h-35b70b32a/)
