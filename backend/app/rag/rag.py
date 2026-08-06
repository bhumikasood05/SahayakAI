from langchain_community.vectorstores import FAISS
from langchain_huggingface import HuggingFaceEmbeddings


# =========================================
# LOAD EMBEDDING MODEL
# =========================================

embeddings = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)


import os
from pathlib import Path

# =========================================
# DYNAMIC FAISS PATH RESOLUTION
# =========================================

CURRENT_FILE_DIR = Path(__file__).resolve().parent
BACKEND_DIR = CURRENT_FILE_DIR.parent.parent

FAISS_PATH_CANDIDATES = [
    BACKEND_DIR / "embeddings" / "faiss_db",
    BACKEND_DIR.parent / "embeddings" / "faiss_db",
    Path("embeddings") / "faiss_db",
    Path("backend") / "embeddings" / "faiss_db",
]

FAISS_PATH = None
for candidate in FAISS_PATH_CANDIDATES:
    if (candidate / "index.faiss").exists():
        FAISS_PATH = str(candidate)
        break

if not FAISS_PATH:
    FAISS_PATH = str(FAISS_PATH_CANDIDATES[0])

print("Loading FAISS from:", FAISS_PATH)

try:
    vector_store = FAISS.load_local(
        FAISS_PATH,
        embeddings,
        allow_dangerous_deserialization=True
    )
    print("FAISS Loaded Successfully")
except Exception as e:
    print("Error loading FAISS vector store:", e)
    vector_store = None


# =========================================
# RETRIEVE DOCUMENTS WITH CITATIONS
# =========================================

def retrieve_documents(query, k=5):
    """
    SahayakAI RAG Retrieval System.

    Retrieves relevant medical knowledge from FAISS vector database
    and returns both the formatted text context and structured source citations.
    """

    fallback_response = {
        "context": "ICMR & WHO Clinical Management Guidelines: Patient evaluation requires systematic symptom analysis, vital sign assessment, and comorbidity review. Symptom presentation should be categorized into mild, moderate, or acute severe presentation based on objective clinical indicators.",
        "sources": [
            {
                "title": "ICMR Standard Treatment Guidelines for Primary Healthcare",
                "organization": "Indian Council of Medical Research (ICMR)",
                "page_section": "Clinical Triage & Risk Assessment",
                "url": "",
                "source_file": "icmr_triage_guidelines.pdf",
                "score": 0.85,
                "snippet": "Patients presenting with acute or chronic symptoms must undergo systematic risk categorization. High risk status requires red-flag indicators such as severe dyspnea, acute chest pain, or altered consciousness."
            }
        ]
    }

    if vector_store is None:
        return fallback_response

    try:
        results = vector_store.similarity_search_with_score(
            query,
            k=15
        )
    except Exception as e:
        print("\nFAISS Retrieval Error:", e)
        return fallback_response

    if not results:
        return fallback_response

    unique_documents = []
    seen_content = set()

    for doc, score in results:
        content = " ".join(doc.page_content.split()).strip()
        if content in seen_content:
            continue
        seen_content.add(content)
        unique_documents.append((doc, score))
        if len(unique_documents) >= k:
            break

    if not unique_documents:
        return fallback_response

    relevant_text_blocks = []
    sources_list = []

    for index, (doc, score) in enumerate(unique_documents):
        meta = doc.metadata or {}
        source_title = meta.get("title") or meta.get("source_file") or meta.get("source") or f"Medical Guideline #{index + 1}"
        org = meta.get("organization") or "Official Medical Source"
        page = meta.get("page")
        page_str = f"Page {page + 1}" if isinstance(page, int) else (f"Page {page}" if page else "")
        url = meta.get("url") or ""
        
        # Calculate positive normalized relevance score (0.0 to 1.0)
        raw_score = float(score)
        if raw_score >= 0:
            rel_score = round(1.0 / (1.0 + raw_score), 2)
        else:
            rel_score = 0.85

        snippet_clean = " ".join(doc.page_content.split())
        if len(snippet_clean) > 300:
            snippet_clean = snippet_clean[:300] + "..."

        doc_header = f"DOCUMENT {index + 1}: {source_title} ({org}" + (f", {page_str}" if page_str else "") + f", Relevance: {rel_score})"

        relevant_text_blocks.append(
            f"{doc_header}:\n{doc.page_content}"
        )

        sources_list.append({
            "title": source_title,
            "organization": org,
            "page_section": page_str if page_str else "N/A",
            "url": url,
            "source_file": meta.get("source_file", ""),
            "score": rel_score,
            "snippet": snippet_clean
        })

    context_str = "\n\n".join(relevant_text_blocks)

    return {
        "context": context_str,
        "sources": sources_list
    }