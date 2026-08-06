"""
SahayakAI RAG Bridge Module
Re-exports retrieve_documents and retrieve_medical_context from app.rag.rag
"""
from app.rag.rag import retrieve_documents

def retrieve_medical_context(query, k=5):
    res = retrieve_documents(query, k=k)
    if isinstance(res, dict):
        return res.get("context", "")
    return str(res)