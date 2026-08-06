# Installation & Setup Guide

Follow this guide to install dependencies and run NexusReach AI locally.

---

## 📋 Prerequisites
Ensure the following packages are installed on your machine:
- **Python**: version `3.10` or `3.11`
- **Node.js**: version `18` or higher
- **npm**: version `9` or higher

---

## 🛠️ Step 1: Backend Setup

1. **Navigate to backend folder**:
   ```bash
   cd backend
   ```

2. **Create virtual environment**:
   ```bash
   python -m venv venv
   ```

3. **Activate virtual environment**:
   - **Windows PowerShell**:
     ```powershell
     .\venv\Scripts\activate
     ```
   - **macOS / Linux**:
     ```bash
     source venv/bin/activate
     ```

4. **Install Python packages**:
   ```bash
   pip install -r requirements.txt
   ```

5. **Configure environment keys**:
   Create a `.env` file in the `backend/` directory referencing the template in `.env.example`:
   ```env
   GEMINI_API_KEY=your_google_gemini_api_key
   CASPIAN_API_KEY=your_caspian_unified_sdk_key
   CASPIAN_BASE_URL=https://api.trycaspianai.com
   DATABASE_URL=sqlite:///./nexusreach.db
   JWT_SECRET_KEY=your_jwt_signing_key_here
   ```

6. **Boot FastAPI Server**:
   ```bash
   python -m uvicorn backend.main:app --reload
   ```
   *Note: On startup, database schema migrations run automatically and seed default admin credentials: `admin@nexusreach.ai` / `admin123`.*

---

## 💻 Step 2: Frontend Setup

1. **Navigate to frontend folder**:
   ```bash
   cd ../frontend
   ```

2. **Install npm dependencies**:
   ```bash
   npm install
   ```

3. **Boot Vite Compiler**:
   ```bash
   npm run dev
   ```
   *Note: The frontend server starts on `http://localhost:5173`. Open this URL in Chrome or Edge, click the **Launch Dashboard** CTA, and log in with your admin credentials.*
