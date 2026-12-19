# SahayakAI - Multi-Agent RAG Elderly Healthcare Platform 🩺🤖

SahayakAI is an educational elderly-care support prototype combining FastAPI, React, LangGraph, retrieval-augmented generation (RAG), and patient records. It organizes reported information into cautious summaries for discussion with a qualified healthcare professional.

> **Important safety notice:** This is not a medical device, diagnostic system, emergency service, or substitute for a licensed clinician. AI-generated conditions, risk labels, medication information, and care suggestions may be incomplete or incorrect and have not been clinically validated. Never use outputs to start, stop, or change medication or delay urgent care. Citations must originate from retrieved local documents; an unavailable index is not medical evidence. Use synthetic data for demos and never upload identifiable patient information to an unapproved environment.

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
- Node.js 20+ and npm
- PostgreSQL 15+ (local development)
- A Groq API key for the current agent workflow

### 1. Backend Setup (Windows PowerShell)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `.env` and set:
- `DATABASE_URL`: your local PostgreSQL connection string, for example `postgresql+psycopg://USER:PASSWORD@localhost:5432/sahayakai_db`.
- `SECRET_KEY`: a unique random secret of at least 32 characters. Generate one with `python -c "import secrets; print(secrets.token_urlsafe(48))"`.
- `GROQ_API_KEY`: your provider key, stored only in this backend environment.
- `CORS_ORIGINS`: comma-separated exact frontend origins.

Create the PostgreSQL database before starting the API. Never commit `backend/.env`, real credentials, patient records, or private medical PDFs.

Add permitted public reference PDFs to `backend/data/medical_pdfs/` and build the local FAISS index:

```powershell
python -c "from app.vector_store import build_vector_store; build_vector_store()"
```

Only use documents whose source, publication/version date, and reuse terms you have verified. If no index is available, the RAG layer returns an empty source list rather than inventing citations.

Start the backend from the `backend` directory:

```powershell
python -m uvicorn app.main:app --reload --port 8000
```

### 2. Frontend Setup

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`).

### 3. Verification

Run available backend tests from `backend`:

```powershell
python -m pytest -q
```

Run frontend checks from `frontend`:

```powershell
npm run lint
npm run build
```

The repository has legacy test scripts as well; inspect their required services and test data before running them. A passing build does not establish clinical validity or production security.

---

## 11. Current Scope, Verification & Limitations

Feature presence is not the same as production validation. Run backend tests, frontend lint/build, authorization checks, and end-to-end workflows against the current commit before claiming a feature is verified.

- Database credentials and JWT signing secrets must be supplied through `backend/.env`; create it from `backend/.env.example`.
- If the FAISS index is unavailable, RAG now returns no sources instead of fabricating a guideline or citation.
- AI agents remain LLM-driven and are not clinically calibrated. Risk scores and possible conditions are informational model outputs, not validated clinical measurements.
- The schema currently uses SQLAlchemy `create_all`; add Alembic migrations before evolving deployed databases.
- Do not use real patient data until consent, privacy, retention, encryption, access controls, audit logging, and applicable legal/regulatory requirements have been independently reviewed.
- Historical test claims are not a substitute for a fresh test run on the current commit.
