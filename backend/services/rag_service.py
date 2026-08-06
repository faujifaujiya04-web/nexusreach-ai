import os
import io
import json
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from google import genai
from pypdf import PdfReader
from docx import Document as DocxDocument
from backend.models.db_models import Document as DBDocument
from backend.utils.logger import setup_logger

logger = setup_logger("rag_service")

# Initialize Gemini Client
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
gemini_client = None
if GEMINI_API_KEY:
    try:
        gemini_client = genai.Client(api_key=GEMINI_API_KEY)
    except Exception as e:
        logger.error(f"Failed to initialize Gemini Client in RAG Service: {e}")

def extract_text(file_bytes: bytes, file_type: str) -> str:
    """Extract text from PDF, DOCX, or text/FAQ files."""
    text = ""
    file_type = file_type.lower()
    
    try:
        if file_type == "pdf":
            pdf_file = io.BytesIO(file_bytes)
            reader = PdfReader(pdf_file)
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        elif file_type in ("docx", "doc"):
            doc_file = io.BytesIO(file_bytes)
            doc = DocxDocument(doc_file)
            for para in doc.paragraphs:
                if para.text:
                    text += para.text + "\n"
        elif file_type in ("json", "faq"):
            # Assume FAQ is list of Q&A objects
            try:
                data = json.loads(file_bytes.decode("utf-8"))
                if isinstance(data, list):
                    for item in data:
                        q = item.get("question", item.get("q", ""))
                        a = item.get("answer", item.get("a", ""))
                        text += f"Question: {q}\nAnswer: {a}\n\n"
                elif isinstance(data, dict):
                    for q, a in data.items():
                        text += f"Question: {q}\nAnswer: {a}\n\n"
            except Exception:
                text = file_bytes.decode("utf-8")
        else:  # TXT or fallbacks
            text = file_bytes.decode("utf-8")
    except Exception as e:
        logger.error(f"Error extracting text from {file_type}: {e}")
        # Return whatever we can, fallback to decoding
        try:
            text = file_bytes.decode("utf-8", errors="ignore")
        except Exception:
            text = ""
            
    return text.strip()

def chunk_text(text: str, chunk_size: int = 1000, overlap: int = 200) -> List[str]:
    """Split text into overlapping chunks for indexing."""
    if not text:
        return []
        
    paragraphs = text.split("\n\n")
    chunks = []
    current_chunk = ""
    
    for para in paragraphs:
        para = para.strip()
        if not para:
            continue
            
        if len(current_chunk) + len(para) < chunk_size:
            current_chunk += para + "\n\n"
        else:
            if current_chunk:
                chunks.append(current_chunk.strip())
            # Handle paragraph bigger than chunk_size
            if len(para) > chunk_size:
                # hard split
                words = para.split()
                temp = ""
                for word in words:
                    if len(temp) + len(word) < chunk_size:
                        temp += word + " "
                    else:
                        chunks.append(temp.strip())
                        temp = word + " "
                current_chunk = temp
            else:
                current_chunk = para + "\n\n"
                
    if current_chunk:
        chunks.append(current_chunk.strip())
        
    return chunks

def get_embedding(text: str) -> Optional[List[float]]:
    """Generate semantic embedding for a text chunk using Gemini text-embedding-004."""
    if not gemini_client:
        return None
        
    try:
        response = gemini_client.models.embed_content(
            model="text-embedding-004",
            contents=text
        )
        # Check if single or batch embedding output
        if hasattr(response, "embedding") and response.embedding:
            return response.embedding.values
        elif hasattr(response, "embeddings") and response.embeddings:
            return response.embeddings[0].values
    except Exception as e:
        logger.warning(f"Failed to generate embedding from Gemini: {e}")
    return None

def cosine_similarity(v1: List[float], v2: List[float]) -> float:
    """Calculate cosine similarity between two vectors."""
    if not v1 or not v2 or len(v1) != len(v2):
        return 0.0
    dot_product = sum(a * b for a, b in zip(v1, v2))
    mag1 = sum(a * a for a in v1) ** 0.5
    mag2 = sum(b * b for b in v2) ** 0.5
    if mag1 == 0.0 or mag2 == 0.0:
        return 0.0
    return dot_product / (mag1 * mag2)

def add_document(db: Session, filename: str, file_bytes: bytes, file_type: str) -> DBDocument:
    """Parse a document, generate chunks, generate embeddings, and save to SQLite."""
    text_content = extract_text(file_bytes, file_type)
    chunks = chunk_text(text_content)
    
    chunk_data = []
    for i, chunk in enumerate(chunks):
        embedding = get_embedding(chunk)
        chunk_data.append({
            "chunk_index": i,
            "text": chunk,
            "embedding": embedding
        })
        
    # Store everything as JSON serialized text in document model for self-containment
    db_doc = DBDocument(
        filename=filename,
        file_type=file_type,
        text_content=json.dumps(chunk_data)
    )
    db.add(db_doc)
    db.commit()
    db.refresh(db_doc)
    logger.info(f"Successfully processed and indexed document '{filename}' into {len(chunks)} chunks.")
    return db_doc

def search_knowledge_base(db: Session, query: str, limit: int = 3) -> List[Dict[str, Any]]:
    """Retrieve relevant chunks matching the query using cosine similarity."""
    logger.info(f"Querying knowledge base: '{query}'")
    query_vector = get_embedding(query)
    
    results = []
    documents = db.query(DBDocument).all()
    
    # Semantic search if query vector is available
    if query_vector:
        for doc in documents:
            try:
                chunks = json.loads(doc.text_content)
                for chunk in chunks:
                    chunk_vector = chunk.get("embedding")
                    if chunk_vector:
                        sim = cosine_similarity(query_vector, chunk_vector)
                        results.append({
                            "filename": doc.filename,
                            "chunk_index": chunk.get("chunk_index"),
                            "text": chunk.get("text"),
                            "score": sim
                        })
            except Exception as e:
                logger.error(f"Error parsing chunks for doc {doc.filename}: {e}")
                
        # Sort by similarity score descending
        results.sort(key=lambda x: x["score"], reverse=True)
        
    # Keyword fallback search if query vector fails or no semantic matches found
    if not results or (results and results[0]["score"] < 0.2):
        logger.info("Using keyword/substring matching fallback for knowledge base search.")
        fallback_results = []
        words = query.lower().split()
        for doc in documents:
            try:
                chunks = json.loads(doc.text_content)
                for chunk in chunks:
                    chunk_text_lower = chunk.get("text", "").lower()
                    # Count matching keywords
                    match_count = sum(1 for w in words if w in chunk_text_lower)
                    if match_count > 0:
                        score = match_count / len(words)
                        fallback_results.append({
                            "filename": doc.filename,
                            "chunk_index": chunk.get("chunk_index"),
                            "text": chunk.get("text"),
                            "score": score
                        })
            except Exception:
                pass
        fallback_results.sort(key=lambda x: x["score"], reverse=True)
        results = fallback_results if fallback_results else results
        
    return results[:limit]
