import sys
import os

sys.path.insert(0, os.path.dirname(__file__))

from app.rag.rag import retrieve_documents

if __name__ == "__main__":
    print("Testing RAG retrieval from real FAISS database...")
    query = "elderly patient with high blood pressure, diabetes, chest pain and cough"
    res = retrieve_documents(query, k=3)
    
    print("\n--- RETRIEVED CONTEXT ---")
    print(res.get("context")[:400] + "...")
    
    print("\n--- RETRIEVED SOURCES & CITATIONS ---")
    for idx, src in enumerate(res.get("sources", [])):
        print(f"\nSource {idx + 1}:")
        print(f"  Title: {src.get('title')}")
        print(f"  Organization: {src.get('organization')}")
        print(f"  Source File: {src.get('source_file')}")
        print(f"  Page/Section: {src.get('page_section')}")
        print(f"  Score: {src.get('score')}")
        print(f"  Snippet: {src.get('snippet')[:150]}...")
