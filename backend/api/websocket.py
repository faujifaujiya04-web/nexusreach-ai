import json
from typing import List
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from backend.utils.logger import setup_logger

logger = setup_logger("websocket_router")
router = APIRouter()

# Track active client websocket channels
active_connections: List[WebSocket] = []

async def connect(websocket: WebSocket):
    await websocket.accept()
    active_connections.append(websocket)
    logger.info(f"New client socket connected. Pool size: {len(active_connections)}")

def disconnect(websocket: WebSocket):
    if websocket in active_connections:
        active_connections.remove(websocket)
        logger.info(f"Client socket disconnected. Pool size: {len(active_connections)}")

async def broadcast_websocket_event(event_type: str, data: dict):
    payload = json.dumps({"event": event_type, "data": data})
    disconnected = []
    
    for connection in active_connections:
        try:
            await connection.send_text(payload)
        except Exception as e:
            logger.warn(f"Failed dispatching socket payload, queueing disconnect: {e}")
            disconnected.append(connection)
            
    for conn in disconnected:
        disconnect(conn)

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await connect(websocket)
    try:
        while True:
            # Maintain active tunnel keepalive. Listen for client inputs.
            data = await websocket.receive_text()
            # Echo heartbeat ping back
            await websocket.send_text(json.dumps({"event": "pong", "data": {}}))
    except WebSocketDisconnect:
        disconnect(websocket)
    except Exception as e:
        logger.error(f"WebSocket processing error: {e}")
        disconnect(websocket)
