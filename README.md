# SahayakAI - Multi-Agent RAG Elderly Healthcare Platform 🩺🤖

SahayakAI is a state-of-the-art, medically responsible, multi-agent AI system with Retrieval-Augmented Generation (RAG) designed specifically for elderly healthcare assessment, symptom analysis, disease risk evaluation, medication safety, and clinical decision support.

---

## 📑 Table of Contents

1. [System Architecture Diagram](#1-system-architecture-diagram)
2. [Multi-Agent Architecture](#2-multi-agent-architecture)
3. [LangGraph Workflow Diagram](#3-langgraph-workflow-diagram)
4. [RAG Pipeline](#4-rag-pipeline)
5. [Database Design / ER Diagram](#5-database-design--er-diagram)
6. [API Documentation](#6-api-documentation)
7. [Authentication and Authorization Flow](#7-authentication-and-authorization-flow)
8. [Patient Memory Workflow](#8-patient-memory-workflow)
9. [Testing Report](#9-testing-report)
10. [Project Setup and Installation Guide](#10-project-setup-and-installation-guide)
11. [Final Project Summary](#11-final-project-summary)

---

## 1. System Architecture Diagram

```mermaid
graph TD
    Client[React 18 Frontend - Dark Theme UI] <-->|JWT Authenticated REST API| Backend[FastAPI Core Server]
    Backend <--> DB[(PostgreSQL / SQLite Database)]
    Backend <-->|Graph Orchestration| Graph[LangGraph Multi-Agent Workflow]
    Graph <-->|Similarity Search| RAG[FAISS Vector Store]
    RAG <--> Embeddings[Sentence-Transformers all-MiniLM-L6-v2]
    RAG <--> PDFs[Official Medical Guidelines - WHO / MoHFW / ICMR PDFs]
    Graph <--> LLM[Llama-3.1-8b via Groq / LangChain]
```

---

## 2. Multi-Agent Architecture

SahayakAI employs a specialized multi-agent architecture where autonomous AI agents collaborate deterministically to complete a clinical health evaluation:

| Agent Name | Primary Responsibility | Input Context | Output Artifact |
| :--- | :--- | :--- | :--- |
| **RAG Retrieval Agent** | Searches FAISS vector store for relevant medical literature, guidelines, and citations | Symptoms, history, age context | `medical_context`, `rag_sources` |
| **Clinical Diagnosis Agent** | Generates differential possible health conditions with confidence percentages (0-100%) | Symptoms, history, RAG context | `diagnosis` (`possible_conditions`, `reasoning`) |
| **Risk Assessment Agent** | Computes risk level (`Low`, `Moderate`, `High`, `Critical`) & score (1-10) with reasoning | Symptoms, pain level, diagnosis | `risk_assessment` (`risk_level`, `risk_score`) |
| **Treatment Recommendation Agent** | Provides general lifestyle, care, and monitoring guidance | Symptoms, diagnosis, medical context | `treatment` (`general_care`, `lifestyle`) |
| **Drug Information Agent** | Analyzes current medications, purpose, side effects, and allergy warnings | Current meds, allergies, history | `drug_information` (`medications`, `safety`) |
| **Patient Explanation Agent** | Translates complex clinical analysis into clear, elderly-friendly language | Diagnosis, risk, treatment | `patient_explanation` (`simple`, `severity`) |
| **Patient Memory Agent** | Aggregates and structures patient encounter memory for database persistence | Entire graph state | `memory` (encounter history summary) |

---

## 3. LangGraph Workflow Diagram

```mermaid
graph LR
    Start([User Survey Submitted]) --> RAG[RAG Agent]
    RAG --> Diagnosis[Diagnosis Agent]
    Diagnosis --> Risk[Risk Agent]
    Risk --> Treatment[Treatment Agent]
    Treatment --> Drug[Drug Information Agent]
    Drug --> Explanation[Patient Explanation Agent]
    Explanation --> Memory[Patient Memory Agent]
    Memory --> DBStore[(Store Report & Memory in DB)]
    DBStore --> Finish([Return Report to React Dashboard])
```

---

## 4. RAG Pipeline

SahayakAI's Retrieval-Augmented Generation (RAG) system ingests authentic, publicly available government and international medical guidelines (World Health Organization ICOPE, Ministry of Health and Family Welfare India Clinical Protocols, Indian Council of Medical Research Guidelines).

### RAG Steps:
1. **PDF Ingestion & Metadata Mapping**: `PyPDFLoader` parses PDFs and extracts page numbers, source filenames, official document titles, and publishing organizations.
2. **Text Chunking**: `RecursiveCharacterTextSplitter` creates 700-character chunks with 100-character overlaps.
3. **Embeddings & Vector Indexing**: `HuggingFaceEmbeddings` (`sentence-transformers/all-MiniLM-L6-v2`) converts chunks into 384-dimensional dense vectors stored in a FAISS index.
4. **Context & Citation Generation**: Top-$k$ similarity results are retrieved with exact metadata (`title`, `organization`, `source_file`, `page_section`, `score`, `snippet`) and injected directly into the LLM prompt and final UI report.

---

## 5. Database Design / ER Diagram

```mermaid
erDiagram
    USERS ||--o| PATIENTS : "has profile"
    PATIENTS ||--o{ SURVEYS : "submits"
    PATIENTS ||--o{ ANALYSIS_REPORTS : "receives"
    SURVEYS ||--o{ ANALYSIS_REPORTS : "generates"

    USERS {
        int id PK
        string name
        string email UK
        string password
    }

    PATIENTS {
        int id PK
        int user_id FK
        int age
        string gender
        string blood_group
        string medical_history
        string allergies
        string current_medications
        string emergency_contact
    }

    SURVEYS {
        int id PK
        int patient_id FK
        string symptoms
        string disease_history
        string medications
        string allergies
        int pain_level
        string duration
        datetime created_at
    }

    ANALYSIS_REPORTS {
        int id PK
        int patient_id FK
        int survey_id FK
        text diagnosis_data
        text risk_data
        text treatment_data
        text drug_data
        text explanation_data
        text memory_data
        text rag_data
        datetime created_at
    }
```

---

## 6. API Documentation

### Base URL: `http://127.0.0.1:8000`

#### Authentication Endpoints
- `POST /users` - Register a new user account.
- `POST /login` - Authenticate user credentials and receive JWT access token.

#### Patient Profile Endpoints (Secured)
- `POST /patients` - Create or update patient profile for authenticated user.
- `GET /patients` - Get all patient records belonging to authenticated user.
- `GET /patients/me` - Get current authenticated user's patient profile.
- `GET /patients/{patient_id}` - Get patient profile by ID (Strict 403 Forbidden if owned by another user).

#### Survey & AI Analysis Endpoints (Secured)
- `POST /surveys` - Submit a new patient health survey.
- `GET /surveys` - Retrieve all surveys submitted by authenticated user.
- `POST /analyze/{survey_id}` - Trigger multi-agent LangGraph analysis and save permanent report in DB.

#### Historical Reports / Memory Endpoints (Secured)
- `GET /reports/patient/{patient_id}` - Retrieve historical AI reports and risk timeline for patient.

---

## 7. Authentication and Authorization Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as React App
    participant API as FastAPI Backend
    participant DB as Database

    User->>Frontend: Enter Email & Password
    Frontend->>API: POST /login
    API->>DB: Query User by Email & Verify Password Hash
    DB-->>API: User Record
    API-->>Frontend: JWT Bearer Token
    Frontend->>Frontend: Save Token in Session State
    
    User->>Frontend: Access Patient Dashboard
    Frontend->>API: GET /reports/patient/1 (Header: Bearer Token)
    API->>API: Decode JWT & Verify Signature
    API->>DB: Verify Patient ID 1 belongs to Token User ID
    alt Authorized
        DB-->>API: Patient Reports
        API-->>Frontend: HTTP 200 OK (Reports Array)
    else Unauthorized
        API-->>Frontend: HTTP 403 Forbidden
    end
```

---

## 8. Patient Memory Workflow

1. **Survey Input**: Patient records symptoms, history, medications, allergies, pain level (1-10), and duration.
2. **Multi-Agent Evaluation**: Agents evaluate symptoms against historical survey records.
3. **Permanent Persistence**: Final diagnosis, risk assessment, drug information, patient explanation, and RAG sources are serialized as JSON strings in the `analysis_reports` table.
4. **Historical Timeline & Comparison**: The React Patient Dashboard queries historical reports sorted by `created_at DESC` to render longitudinal risk level trends (`Low`, `Moderate`, `High`, `Critical`) and compare symptom changes over time.

---

## 9. Testing Report

Comprehensive automated and edge-case testing was performed using Python test suites (`test_edge_cases.py`, `test_rag.py`, `test_workflow.py`).

| Test Case | Inputs / Scenario | Expected Result | Pass / Fail |
| :--- | :--- | :--- | :---: |
| **Confidence Normalization** | Decimal confidence values (`0.7`, `0.85`) | Formatted as percentage (`70%`, `85%`) | **PASS** ✅ |
| **Missing Optional Fields** | Empty medications, allergies, or history | Handled gracefully without crash | **PASS** ✅ |
| **Critical Multi-Symptom Case** | Chest pain, dyspnea, CAD, pain level 9/10 | Risk level = `High`/`Critical`, score 8/10 | **PASS** ✅ |
| **Real RAG Citations** | Querying FAISS index with respiratory symptoms | Returns authentic titles & page citations | **PASS** ✅ |
| **Authorization Check** | Accessing unauthorized patient record | HTTP 403 Forbidden returned | **PASS** ✅ |
| **Pydantic Schema Serialization** | Full LangGraph response dictionary | Validates cleanly without circular refs | **PASS** ✅ |

---

## 10. Project Setup and Installation Guide

### Prerequisites
- Python 3.11+
- Node.js 18+ and npm
- Groq API Key (in `.env`)

### 1. Backend Setup
```powershell
cd backend
python -m venv venv311
.\venv311\Scripts\activate
pip install -r requirements.txt
pip install pypdf

# Build FAISS Vector Database with Real Medical PDFs
python app/vector_store.py

# Run FastAPI Backend Server
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend Setup
```powershell
cd frontend
npm install
npm run dev
```

### 3. Running Edge-Case Verification Tests
```powershell
cd backend
.\venv311\Scripts\python.exe test_edge_cases.py
.\venv311\Scripts\python.exe test_rag.py
```

---

## 11. Final Project Summary

SahayakAI is now a fully functional, professional, secure, and medically responsible elderly healthcare AI platform:
- **AI Output Fixed**: Confidence values properly display as percentages (e.g. 70%), risk scores display 1-10 with levels (`Low`, `Moderate`, `High`, `Critical`).
- **Authentic RAG Citations**: Citations are dynamically retrieved from real ingested government and official medical PDFs (WHO, MoHFW, ICMR).
- **Permanent Database Memory**: Full surveys and AI analysis reports are stored permanently in PostgreSQL/SQLite.
- **JWT Authorization**: User data isolation is enforced across all endpoints.
- **React Patient History Dashboard**: Intuitive, professional UI component displaying patient profile, survey history, and report comparisons.
- **Thoroughly Verified**: All edge cases and workflow scripts tested and passing cleanly.
