# Troubleshooting Guide

Solutions to common issues encountered during setup or runtime.

---

## 🛑 1. Uvicorn Reload Lock (Windows)
**Symptoms**: The server halts or Uvicorn fails to refresh changes.
**Cause**: File locks on SQLite (`nexusreach.db`) on Windows environments during intense database writes.
**Solution**:
1. Stop the server task by pressing `Ctrl + C` in PowerShell.
2. Ensure no zombie python processes are holding files:
   ```powershell
   Get-Process python | Stop-Process -Force
   ```
3. Restart uvicorn:
   ```powershell
   python -m uvicorn backend.main:app --reload
   ```

---

## 🔑 2. Missing API Credentials Warnings
**Symptoms**: AI responses fall back to default regex messages or log `429` / `401` errors.
**Cause**: `GEMINI_API_KEY` or `CASPIAN_API_KEY` is undefined or incorrect inside `backend/.env`.
**Solution**:
1. Open [backend/.env](file:///c:/Users/fauji/Desktop/NexusReachAI/backend/.env) and verify keys.
2. Restart uvicorn to reload environment values.

---

## 🎤 3. Voice Assistant Errors
**Symptoms**: Input box displays *"Microphone permission denied"* or *"Speech recognition is not supported"*.
**Cause**: The browser blocked microphone permissions, or does not support standard Speech Recognition APIs (e.g. Firefox).
**Solution**:
1. Use **Google Chrome** or **Microsoft Edge**.
2. Click the Lock icon in the URL search bar, allow microphone access, and reload page.

---

## 🗄️ 4. SQLite Database Locks
**Symptoms**: API responses return `500 Internal Server Error` with SQLite database lock messages.
**Cause**: Multi-threaded access conflicts when the Caspian listener thread and Uvicorn api loop write to SQLite simultaneously.
**Solution**:
Inside `backend/database/connection.py`, ensure connection url parameters include timeout configurations:
```python
engine = create_engine(
    DATABASE_URL, 
    connect_args={"timeout": 30, "check_same_thread": False}
)
```
This is pre-configured and optimized in NexusReach.
