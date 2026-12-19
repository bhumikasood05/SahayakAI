<div align="center">

<img src="docs/cover.png" width="100%" alt="SahayakAI — Multi-Agent RAG Elderly Healthcare Support"/>

<br/>

<p>
  <a href="https://sahayak-ai-ecru.vercel.app/"><img src="https://img.shields.io/badge/Frontend_Preview-Vercel-0F172A?style=flat-square&color=38BDF8" alt="Frontend Preview"/></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-1E293B?style=flat-square" alt="MIT License"/></a>
  <img src="https://img.shields.io/badge/Scope-Educational_Prototype-0F172A?style=flat-square&color=8B5CF6" alt="Educational Prototype"/>
</p>

</div>

# SahayakAI — Multi-Agent RAG Elderly Healthcare Support

> **Frontend Preview:** [sahayak-ai-ecru.vercel.app](https://sahayak-ai-ecru.vercel.app/) *(UI preview only — requires a deployed FastAPI backend configured via `VITE_API_URL` for live multi-agent analysis.)*

An educational prototype exploring how a **7-node LangGraph multi-agent workflow** and **Retrieval-Augmented Generation (RAG)** over medical reference PDFs can help elderly patients and caregivers organize symptoms, understand risk levels, and review plain-language health summaries with source citations.

> **Important Medical & Safety Disclaimer**  
> SahayakAI is an **educational and decision-support prototype only**. It does **not** diagnose medical conditions, prescribe treatments, or replace a qualified doctor. In an emergency, contact local emergency services immediately.

---

## Problem Statement

Elderly patients and caregivers often face fragmented health information, confusing clinical terminology, and difficulty tracking symptoms across multiple visits. Generic chatbots can answer loosely without citing sources or keeping structured visit history.

## Solution & Key Features

- **Structured Symptom Survey:** Captures symptoms, pain level (1–10), duration, medical history, current medications, and allergies.
- **7-Node LangGraph Workflow:** Sequential state graph executing retrieval, differential possibilities, risk assessment, general care guidance, medication safety notes, elderly-friendly explanation, and encounter memory.
- **RAG over Medical Guidelines:** Indexes user-supplied medical PDFs (e.g., WHO, MoHFW, ICMR reference documents placed in `backend/data/medical_pdfs/`) using HuggingFace embeddings (`all-MiniLM-L6-v2`) and FAISS for citation-backed context retrieval.
- **JWT-Authenticated Patient History:** Users register/sign in with bcrypt-hashed passwords and JWT tokens; ownership checks restrict `GET /patients/{id}`, surveys, and reports to the owning account.
- **Persistent Encounter Memory:** Saves surveys and serialized analysis reports to PostgreSQL (or local SQLite fallback for quick development).
- **Caregiver-Friendly Report View:** Displays risk badges, differential possibilities, source snippets, and print-friendly summaries in a responsive dark-teal healthcare UI.

---

## Tech Stack (Verified from Code)

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, React Router 7, Framer Motion, Lucide React, Custom CSS |
| **Backend** | Python 3.11+, FastAPI, Pydantic, SQLAlchemy |
| **Database** | PostgreSQL (via `psycopg`) or local SQLite fallback (`DATABASE_URL`) |
| **Auth & Security** | JWT (`python-jose`), bcrypt password hashing (`passlib`), environment-based `SECRET_KEY` & `CORS_ORIGINS` |
| **AI & Orchestration** | LangGraph, LangChain Community/Core, Groq (`llama-3.1-8b-instant` / `llama-3.3-70b-versatile`), optional Google Gemini (`google-genai`), LangSmith tracing |
| **RAG / Vector Search** | `pypdf` (`PyPDFLoader`), `RecursiveCharacterTextSplitter`, `sentence-transformers/all-MiniLM-L6-v2`, FAISS |

---

## System Architecture

```mermaid
graph LR
    UI["React 19 Frontend\n(VITE_API_URL)"] -->|JWT Bearer REST| API["FastAPI Backend"]
    API --> DB[("PostgreSQL / SQLite")]
    API --> Graph["LangGraph 7-Node Workflow"]

    subgraph Pipeline["Sequential Agent Pipeline"]
        RAG["1. RAG Retrieval"] --> Dx["2. Diagnosis"]
        Dx --> Risk["3. Risk Assessment"]
        Risk --> Tx["4. Treatment Guidance"]
        Tx --> Drug["5. Drug Information"]
        Drug --> Exp["6. Patient Explanation"]
        Exp --> Mem["7. Memory Summary"]
    end

    Graph --> RAG
    RAG <--> FAISS[("FAISS Vector Index\n(local medical PDFs)")]
    Pipeline <--> LLM["Groq / Gemini LLM"]
    Mem --> DB
```

---

## Project Structure

```text
SahayakAI/
├── backend/
│   ├── app/
│   │   ├── agents/          # 7 specialized agents + symptom helper
│   │   ├── graph/           # LangGraph state, nodes, builder, router
│   │   ├── rag/             # FAISS loader & citation retrieval
│   │   ├── utils/           # JSON cleaning utilities
│   │   ├── auth.py          # OAuth2 / JWT user dependency
│   │   ├── database.py      # Env-configured SQLAlchemy engine (PG / SQLite)
│   │   ├── gemini.py        # Optional Google Gemini adapter
│   │   ├── groq.py          # Groq retry/fallback helper
│   │   ├── llm.py           # Shared LangChain ChatGroq client
│   │   ├── main.py          # FastAPI routes & CORS config
│   │   ├── models.py        # User, Patient, Survey, AnalysisReport ORM
│   │   ├── schemas.py       # Pydantic request/response models
│   │   ├── security.py      # bcrypt & JWT helpers (no hardcoded secrets)
│   │   └── vector_store.py  # PDF ingestion & FAISS index builder
│   ├── tests/               # Auth unit test
│   ├── .env.example         # Safe placeholder configuration
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/      # LandingPage, DashboardHome, SymptomAnalyzer, PatientDashboard, etc.
│   │   ├── api.js           # Centralized API client (uses VITE_API_URL)
│   │   ├── App.jsx
│   │   └── App.css
│   ├── .env.example
│   └── package.json
├── docs/
│   └── SYSTEM_ARCHITECTURE.md
├── LICENSE
└── README.md
```

---

## API Overview

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :-: | :--- |
| `GET` | `/` | No | Health check |
| `POST` | `/users` | No | Register a user account |
| `POST` | `/login` | No | Sign in and obtain JWT access token |
| `POST` | `/patients` | JWT | Create or update authenticated user's patient profile |
| `GET` | `/patients/me` | JWT | Fetch current user's patient profile |
| `GET` | `/patients/{id}` | JWT | Fetch patient by ID (owner only; `403` otherwise) |
| `POST` | `/surveys` | JWT | Submit symptom survey |
| `GET` | `/surveys` | JWT | List surveys for authenticated user |
| `POST` | `/analyze/{survey_id}` | JWT | Run 7-node LangGraph analysis and persist report |
| `GET` | `/reports/patient/{patient_id}` | JWT | Fetch historical reports (owner only) |

Interactive API documentation is available at `http://127.0.0.1:8000/docs` when the backend is running.

---

## Local Setup & Installation

### Prerequisites
- Python 3.11+
- Node.js 18+
- A Groq API key (and/or Gemini API key)
- PostgreSQL (optional — omit `DATABASE_URL` to use local SQLite `sahayakai.db`)

### 1. Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
# Edit backend/.env with your GROQ_API_KEY, SECRET_KEY, and optional DATABASE_URL
```

To build the FAISS vector index, place medical reference PDFs in `backend/data/medical_pdfs/` (excluded from git) and run:

```powershell
.\.venv\Scripts\python.exe -m app.vector_store
```

Start the FastAPI server:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

### 2. Frontend

```powershell
cd frontend
npm install
Copy-Item .env.example .env
# Set VITE_API_URL to your running backend URL (defaults to http://127.0.0.1:8000)
npm run dev
```

### Deployment Note (Vercel)
If deploying the frontend separately (e.g., on Vercel), set `VITE_API_URL` in the frontend project's environment variables to your deployed HTTPS backend URL, and add your Vercel origin to `CORS_ORIGINS` in the backend environment.

---

## Environment Variables (Safe Placeholders)

**`backend/.env`**
```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/sahayakai_db
SECRET_KEY=replace_with_a_long_random_secret_key
ACCESS_TOKEN_EXPIRE_MINUTES=60
APP_ENV=development
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
GROQ_API_KEY=your_groq_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash
```

**`frontend/.env`**
```env
VITE_API_URL=http://127.0.0.1:8000
```

---

## Verification Status

- Python syntax verification (`py_compile`): passes across all backend Python modules.
- Automated backend scripts live under `backend/` (`test_edge_cases.py`, `test_rag.py`, `test_workflow.py`, `tests/test_login.py`) and require installed ML/LLM packages + valid API keys to run end-to-end.
- No live accuracy or clinical validation metrics are claimed.

## Current Limitations & Future Improvements

- **Not clinically validated:** Output is generated by general-purpose LLMs grounded in retrieved PDF snippets and should not be relied upon for diagnosis.
- **Settings tab is preview-only:** Grounding strictness selector in the UI is not yet wired to a backend preference endpoint.
- **Large stylesheet:** `frontend/src/App.css` would benefit from splitting into modular component stylesheets.
- **Test consolidation:** Moving root-level scripts under `backend/tests/` and mocking LLM calls for CI pytest execution.
- **Live backend deployment:** Hosting the FastAPI + FAISS backend alongside the Vercel frontend will enable a working public live demo.
- **Accessibility & screenshots:** Adding captured UI screenshots and verifying WCAG contrast across all forms and modals.

## License

MIT License — see [LICENSE](LICENSE).
