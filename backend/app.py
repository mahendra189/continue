import os
from typing import List, Dict
import logging
from datetime import datetime

from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import chromadb
from chromadb.utils import embedding_functions
from sentence_transformers import SentenceTransformer
import ollama
from fastapi import Request
# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(title="Continue DB Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://frontend:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Set ChromaDB path to a local directory
CHROMA_PATH = "./chroma_data"  # Writable directory in project root
os.makedirs(CHROMA_PATH, exist_ok=True)  # Create directory if it doesn't exist

# Initialize ChromaDB client
try:
    chroma_client = chromadb.PersistentClient(path=CHROMA_PATH)
    logger.info(f"ChromaDB initialized at {CHROMA_PATH}")
except Exception as e:
    logger.error(f"Failed to initialize ChromaDB: {str(e)}")
    raise

# Embedding model
embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
ef = embedding_functions.SentenceTransformerEmbeddingFunction(model_name='all-MiniLM-L6-v2')

# Assume Ollama with Llama3 is running (e.g., ollama run llama3)
LLM_MODEL = 'llama3.2:3b'

class UpdateRequest(BaseModel):
    context_id: str  # Unique context ID (e.g., conversation thread ID)
    text: str  # Plain text chat history
    title:str =""

class ContinueRequest(BaseModel):
    context_id: str
    prompt: str

class ChatRequest(BaseModel):
    context_id: str
    prompt: str
    model:str
    history: List[Dict[str, str]] = []  # Optional chat history for full conversation

class ContextInfo(BaseModel):
    context_id: str
    collection_name: str
    chunk_count: int
    created_at: str
    last_updated: str
    title:str =""

@app.get("/contexts", response_model=List[ContextInfo])
async def get_all_contexts():
    """
    Get all existing contexts with their metadata
    """
    try:
        # Get all collections from ChromaDB
        collections = chroma_client.list_collections()
        
        contexts = []
        for collection in collections:
            # Only include collections that match our context naming pattern
            if collection.name.startswith('context_'):
                # Extract context_id from collection name
                context_id = collection.name.replace('context_', '').replace('_', '-')
                
                # Get collection metadata
                try:
                    col = chroma_client.get_collection(collection.name)
                    chunk_count = col.count()
                    # Log all metadata key-value pairs
                    # if col.metadata:
                    #     for key, value in col.metadata.items():
                    #         logger.info(f"Metadata [{collection.name}] {key}: {value}")
                    # Get metadata if available, otherwise use defaults
                    metadata = col.metadata or {}
                    created_at = metadata.get('created_at', datetime.now().isoformat())
                    last_updated = metadata.get('last_updated', datetime.now().isoformat())
                    title = metadata.get('title', '')  # Get title from metadata
                    
                    context_info = ContextInfo(
                        context_id=context_id,
                        collection_name=collection.name,
                        chunk_count=chunk_count,
                        created_at=created_at,
                        last_updated=last_updated,
                        title=title  # Include title in response
                    )
                    contexts.append(context_info)
                    
                except Exception as e:
                    logger.warning(f"Error getting info for collection {collection.name}: {str(e)}")
                    continue
        
        logger.info(f"Found {len(contexts)} contexts")
        return contexts
        
    except Exception as e:
        logger.error(f"Error getting contexts: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to retrieve contexts: {str(e)}")
@app.get("/contexts/{context_id}")
async def get_context_info(context_id: str):
    """
    Get detailed information about a specific context
    """
    try:
        collection_name = f"context_{context_id.replace('-', '_')}"
        
        try:
            collection = chroma_client.get_collection(name=collection_name)
        except Exception:
            raise HTTPException(status_code=404, detail=f"Context '{context_id}' not found")
        
        # Get collection info
        chunk_count = collection.count()
        metadata = collection.metadata or {}
        
        # Get sample documents (first 5)
        results = collection.get(limit=5, include=["documents", "metadatas"])
        
        context_info = {
            "context_id": context_id,
            "collection_name": collection_name,
            "chunk_count": chunk_count,
            "created_at": metadata.get('created_at', datetime.now().isoformat()),
            "last_updated": metadata.get('last_updated', datetime.now().isoformat()),
            "title": metadata.get('title', ''),  # Include title
            "sample_chunks": results.get("documents", [])[:3],  # First 3 chunks as preview
        }
        
        return context_info
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting context info: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/contexts/{context_id}")
async def delete_context(context_id: str):
    """
    Delete a specific context and its collection
    """
    try:
        collection_name = f"context_{context_id.replace('-', '_')}"
        
        try:
            chroma_client.delete_collection(name=collection_name)
            logger.info(f"Deleted context {context_id}")
            return {"message": f"Context '{context_id}' deleted successfully"}
        except Exception:
            raise HTTPException(status_code=404, detail=f"Context '{context_id}' not found")
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting context: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/update")
async def update_chat(request:Request,req: UpdateRequest):
    raw_body = await request.body()
    logger.info("Update request received", extra={
        "context_id": req.context_id, 
        "title": req.title,
        "text_length": len(req.text)
    })
    try:
        # Get or create collection for the specific context (like a table)
        collection_name = f"context_{req.context_id.replace('-', '_')}"  # Sanitize for collection name
        
        current_time = datetime.now().isoformat()
        
        # Check if collection already exists to preserve created_at timestamp
        try:
            existing_collection = chroma_client.get_collection(name=collection_name)
            existing_metadata = existing_collection.metadata or {}
            created_at = existing_metadata.get('created_at', current_time)
        except:
            # Collection doesn't exist, so this is a new creation
            created_at = current_time
        
        # Prepare metadata for collection
        collection_metadata = {
            "created_at": created_at,
            "last_updated": current_time,
            "title": req.title
        }
        
        collection = chroma_client.get_or_create_collection(
            name=collection_name, 
            embedding_function=ef,
            metadata=collection_metadata
        )
        
        # Clear existing documents (for updates)
        try:
            existing_ids = collection.get()["ids"]
            if existing_ids:
                collection.delete(ids=existing_ids)
        except Exception as e:
            logger.warning(f"Error clearing existing documents: {str(e)}")
        
        # Split text into chunks (simple split by sentences for demo)
        chunks = [chunk.strip() for chunk in req.text.split('.') if chunk.strip()]
        
        if not chunks:
            raise HTTPException(status_code=400, detail="No valid content to process")
        
        # Generate embeddings
        embeddings = embedding_model.encode(chunks).tolist()
        
        # Generate unique IDs
        ids = [f"{req.context_id}_{i}" for i in range(len(chunks))]
        
        # Create metadata for each chunk
        chunk_metadata = [
            {
                "chunk_index": i,
                "context_id": req.context_id,
                "created_at": current_time
            } for i in range(len(chunks))
        ]
        
        # Add to collection
        collection.add(
            documents=chunks,
            embeddings=embeddings,
            ids=ids,
            metadatas=chunk_metadata
        )
        
        # Update collection metadata with final values
        collection.modify(metadata={
            "created_at": created_at,
            "last_updated": current_time,
            "total_chunks": len(chunks),
            "title": req.title
        })
        
        logger.info(f"Updated {len(chunks)} chunks for context {req.context_id} with title: {req.title}")
        return {
            "message": "Context updated successfully", 
            "chunks_added": len(chunks),
            "context_id": req.context_id,
            "title": req.title
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in update_chat: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/continue")
async def continue_prompt(req: ContinueRequest):
    try:
        collection_name = f"context_{req.context_id.replace('-', '_')}"
        
        try:
            collection = chroma_client.get_collection(name=collection_name)
        except Exception:
            raise HTTPException(status_code=404, detail=f"Context '{req.context_id}' not found")
        
        if collection.count() == 0:
            raise HTTPException(status_code=404, detail="Context is empty")
        
        # Embed the prompt
        prompt_embedding = embedding_model.encode([req.prompt]).tolist()[0]
        
        # Semantic search (top 5 relevant chunks)
        results = collection.query(
            query_embeddings=[prompt_embedding],
            n_results=min(5, collection.count())
        )
        
        documents = results.get('documents')
        if documents is not None and len(documents) > 0 and documents[0]:
            relevant_chunks = documents[0]
        else:
            relevant_chunks = []
        
        # Augment the prompt
        augmented_prompt = f"""Based on the following context:

{chr(10).join(relevant_chunks)}

Now, continue or respond to: {req.prompt}"""
        
        logger.info(f"Generated augmented prompt for context {req.context_id}")
        return {
            "augmented_prompt": augmented_prompt,
            "context_chunks_used": len(relevant_chunks),
            "context_id": req.context_id
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in continue_prompt: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/chat")
async def chat_with_rag(req: ChatRequest):
    try:
        collection_name = f"context_{req.context_id.replace('-', '_')}"
        
        try:
            collection = chroma_client.get_collection(name=collection_name)
        except Exception:
            raise HTTPException(status_code=404, detail=f"Context '{req.context_id}' not found")
        
        if collection.count() == 0:
            raise HTTPException(status_code=404, detail="Context is empty")
        
        # Embed the prompt
        prompt_embedding = embedding_model.encode([req.prompt]).tolist()[0]
        
        # Semantic search (top 5 relevant chunks)
        results = collection.query(
            query_embeddings=[prompt_embedding],
            n_results=min(5, collection.count())
        )
        
        relevant_chunks = results['documents'][0]
        
        # Build system prompt for RAG
        system_prompt = f"""You are a helpful assistant. Use the following context to answer the user's query accurately and helpfully.

Context:
{chr(10).join(relevant_chunks)}

Instructions:
- Answer based primarily on the provided context
- If the context doesn't contain relevant information, say so clearly
- Be concise but comprehensive
- Maintain a helpful and professional tone"""
        
        # Format messages for Ollama (including history)
        messages = [
            {"role": "system", "content": system_prompt}
        ] + req.history + [
            {"role": "user", "content": req.prompt}
        ]
        
        # Generate response with Ollama
        try:
            response = ollama.chat(model=req.model, messages=messages)
            if not response or 'message' not in response:
                raise Exception("Invalid response from Ollama")
        except Exception as e:
            logger.error(f"Ollama error: {str(e)}")
            raise HTTPException(status_code=503, detail="AI service unavailable. Please check if Ollama is running.")
        
        logger.info(f"Generated chat response for context {req.context_id}")
        return {
            "response": response['message']['content'],
            "context_chunks_used": len(relevant_chunks),
            "context_id": req.context_id
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in chat_with_rag: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    try:
        # Test ChromaDB connection
        chroma_client.heartbeat()
        
        # Test Ollama connection
        ollama.list()
        
        return {
            "status": "healthy",
            "chroma_path": CHROMA_PATH,
            "llm_model": LLM_MODEL,
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"Health check failed: {str(e)}")
        raise HTTPException(status_code=503, detail=f"Service unhealthy: {str(e)}")

# Run with uvicorn (in Docker CMD or locally)
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
