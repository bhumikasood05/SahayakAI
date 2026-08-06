# SahayakAI System Architecture & Workflow Documentation

## 1. System Architecture Overview

SahayakAI is an intelligent, multi-agent healthcare platform engineered for elderly healthcare management. It combines **LangGraph stateful workflow orchestration**, **FAISS Vector Database RAG**, and **Groq/Gemini LLM agents** with a **FastAPI backend** and **React frontend**.

```mermaid
graph TD
    Client[React Frontend] -->|JWT Authorized Requests| FastAPI[FastAPI Backend Server]
    FastAPI --> Auth[JWT & User Authorization]
    FastAPI --> DB[(PostgreSQL / SQLite Database)]
    FastAPI --> GraphRouter[LangGraph Multi-Agent Router]

    subgraph LangGraph Multi-Agent Workflow
        GraphRouter --> RAGNode[RAG Retrieval Node]
        RAGNode --> FAISS[(FAISS Vector Database)]
        RAGNode --> DiagnosisNode[Diagnosis Agent Node]
        DiagnosisNode --> RiskNode[Risk Assessment Node]
        RiskNode --> TreatmentNode[Treatment Agent Node]
        TreatmentNode --> DrugNode[Drug Information Agent Node]
        DrugNode --> ExplanationNode[Patient Explanation Node]
        ExplanationNode --> MemoryNode[Patient Memory Node]
    end

    MemoryNode --> FastAPI
    FastAPI -->|JSON Analysis + Citations| Client
```

---

## 2. Multi-Agent Architecture

Each AI Agent in SahayakAI operates with strict single-responsibility boundaries:

1. **RAG Agent**: Searches FAISS vector store using patient symptoms and history to retrieve official medical knowledge and source citations.
2. **Diagnosis Agent**: Evaluates symptoms, medical history, and retrieved RAG context to formulate differential diagnosis with normalized confidence scores (0-100%).
3. **Risk Assessment Agent**: Calculates clinical risk level (`Low`, `Moderate`, `High`, `Critical`) and risk score (1-10) with immediate red-flag warnings.
4. **Treatment Agent**: Provides non-prescriptive, safe elderly care guidelines, lifestyle recommendations, and monitoring advice.
5. **Drug Agent**: Analyzes current patient medications, flags potential safety concerns, side-effects, and allergy precautions.
6. **Patient Explanation Agent**: Translates complex clinical findings into calm, plain-language, elderly-friendly summaries.
7. **Memory Agent**: Aggregates patient historical memory and stores permanent analysis snapshots in the database.

---

## 3. RAG Pipeline

```mermaid
sequenceDiagram
    autonumber
    participant App as FastAPI Backend
    participant RAG as RAG Agent
    participant Embed as HuggingFace Embeddings
    participant DB as FAISS Vector Store

    App->>RAG: Invoke with Patient Survey
    RAG->>Embed: Embed Symptoms & History Query
    Embed->>DB: Similarity Search (k=15)
    DB-->>RAG: Candidate Chunks + Metadata
    RAG->>RAG: Deduplicate & Rank Top Chunks
    RAG-->>App: Medical Context String + Citations List
```
