from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
import json

from backend.database.connection import get_db
from backend.models.db_models import Document, Notification
from backend.services.rag_service import add_document
from backend.api.auth import get_current_user
from backend.utils.logger import setup_logger

logger = setup_logger("api_documents")
router = APIRouter(prefix="/documents", tags=["Knowledge Base (RAG)"])

@router.get("/")
def list_documents(db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """List all uploaded knowledge base files."""
    docs = db.query(Document).order_by(Document.created_at.desc()).all()
    result = []
    for doc in docs:
        # Count chunks
        try:
            chunks = json.loads(doc.text_content)
            chunk_count = len(chunks)
        except Exception:
            chunk_count = 0
            
        result.append({
            "id": doc.id,
            "filename": doc.filename,
            "file_type": doc.file_type,
            "chunk_count": chunk_count,
            "created_at": doc.created_at.isoformat()
        })
    return result

@router.post("/upload")
async def upload_document(file: UploadFile = File(...), db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Upload and process document (PDF, DOCX, TXT, JSON/FAQ) for RAG."""
    filename = file.filename
    file_type = filename.split(".")[-1] if "." in filename else "txt"
    
    logger.info(f"Uploading file '{filename}' of type '{file_type}'...")
    
    try:
        file_bytes = await file.read()
        db_doc = add_document(db, filename, file_bytes, file_type)
        
        # Add system notification for upload
        notif = Notification(
            type="kb",
            title="Knowledge Base Updated",
            body=f"Document '{filename}' successfully parsed and indexed by RAG service."
        )
        db.add(notif)
        db.commit()
        
        try:
            chunks = json.loads(db_doc.text_content)
            chunk_count = len(chunks)
        except Exception:
            chunk_count = 0
            
        return {
            "status": "success",
            "document_id": db_doc.id,
            "filename": db_doc.filename,
            "chunk_count": chunk_count
        }
    except Exception as e:
        logger.error(f"Error handling document upload '{filename}': {e}")
        raise HTTPException(status_code=500, detail=f"Failed to process document: {str(e)}")

@router.delete("/{document_id}")
def delete_document(document_id: int, db: Session = Depends(get_db), current_user = Depends(get_current_user)):
    """Delete a document and its indexed vector chunks from RAG database."""
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
        
    db.delete(doc)
    
    # Add system notification
    notif = Notification(
        type="kb",
        title="Knowledge Base Item Deleted",
        body=f"Document '{doc.filename}' has been removed from the search index."
    )
    db.add(notif)
    db.commit()
    logger.info(f"Deleted document {document_id}")
    return {"status": "success", "message": "Document deleted from RAG index."}
