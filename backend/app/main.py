from fastapi import FastAPI, Depends, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
import json
import os
from typing import List

from app.database import engine, Base, SessionLocal
from app import models
import app.schemas as schemas

from app.security import (
    hash_password,
    verify_password,
    create_access_token
)

from app.auth import get_current_user
from app.graph.graph_router import analyze_health


# =========================================================
# CREATE DATABASE TABLES
# =========================================================

Base.metadata.create_all(bind=engine)


# =========================================================
# FASTAPI APPLICATION
# =========================================================

app = FastAPI(
    title="SahayakAI API",
    version="1.0.0",
    description="Multi-Agent Multi-RAG Elderly Healthcare Platform"
)


# =========================================================
# CORS CONFIGURATION
# =========================================================

# Comma-separated frontend origins; keep this list explicit in production.
CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


# =========================================================
# DATABASE CONNECTION
# =========================================================

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# =========================================================
# HOME / HEALTH CHECK
# =========================================================

@app.get("/")
def home():
    return {
        "message": "Welcome to SahayakAI 🚀",
        "status": "Backend is running successfully!"
    }


# =========================================================
# USER REGISTER
# =========================================================

@app.post(
    "/users",
    response_model=schemas.UserResponse
)
def create_user(
    user: schemas.UserCreate,
    db: Session = Depends(get_db)
):
    new_user = models.User(
        name=user.name,
        email=user.email,
        password=hash_password(user.password)
    )

    db.add(new_user)

    try:
        db.commit()
        db.refresh(new_user)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Email already exists"
        )

    return new_user


# =========================================================
# USER LOGIN
# =========================================================

@app.post(
    "/login",
    response_model=schemas.Token
)
async def login(
    request: Request,
    db: Session = Depends(get_db)
):
    content_type = request.headers.get("content-type", "")

    username = None
    password = None

    if "application/x-www-form-urlencoded" in content_type:
        form = await request.form()
        username = form.get("username") or form.get("email")
        password = form.get("password")
    else:
        payload = await request.json()
        username = payload.get("email") or payload.get("username")
        password = payload.get("password")

    db_user = db.query(models.User).filter(
        models.User.email == username
    ).first()

    if db_user is None or not verify_password(password, db_user.password):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = create_access_token(
        {
            "sub": db_user.email,
            "user_id": db_user.id
        }
    )

    return {
        "access_token": token,
        "token_type": "bearer"
    }


# =========================================================
# CREATE PATIENT (SECURED)
# =========================================================

@app.post(
    "/patients",
    response_model=schemas.PatientResponse
)
def create_patient(
    patient: schemas.PatientCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Check if patient already exists for user
    existing_patient = db.query(models.Patient).filter(
        models.Patient.user_id == current_user.id
    ).first()

    if existing_patient:
        existing_patient.age = patient.age
        existing_patient.gender = patient.gender
        existing_patient.blood_group = patient.blood_group
        existing_patient.medical_history = patient.medical_history
        existing_patient.allergies = patient.allergies
        existing_patient.current_medications = patient.current_medications
        existing_patient.emergency_contact = patient.emergency_contact
        db.commit()
        db.refresh(existing_patient)
        return existing_patient

    new_patient = models.Patient(
        user_id=current_user.id,
        age=patient.age,
        gender=patient.gender,
        blood_group=patient.blood_group,
        medical_history=patient.medical_history,
        allergies=patient.allergies,
        current_medications=patient.current_medications,
        emergency_contact=patient.emergency_contact
    )

    db.add(new_patient)
    db.commit()
    db.refresh(new_patient)

    return new_patient


# =========================================================
# GET PATIENTS FOR CURRENT USER (SECURED)
# =========================================================

@app.get(
    "/patients",
    response_model=List[schemas.PatientResponse]
)
def get_patients(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(models.Patient).filter(
        models.Patient.user_id == current_user.id
    ).all()


@app.get(
    "/patients/me",
    response_model=schemas.PatientResponse
)
def get_my_patient(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    patient = db.query(models.Patient).filter(
        models.Patient.user_id == current_user.id
    ).first()

    if not patient:
        raise HTTPException(status_code=404, detail="Patient profile not found")

    return patient


# =========================================================
# GET PATIENT BY ID (SECURED WITH AUTHORIZATION)
# =========================================================

@app.get(
    "/patients/{patient_id}",
    response_model=schemas.PatientResponse
)
def get_patient(
    patient_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    patient = db.query(models.Patient).filter(
        models.Patient.id == patient_id
    ).first()

    if patient is None:
        raise HTTPException(status_code=404, detail="Patient not found")

    if patient.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden: Unauthorized access to patient profile")

    return patient


# =========================================================
# CREATE SURVEY (SECURED)
# =========================================================

@app.post(
    "/surveys",
    response_model=schemas.SurveyResponse
)
def create_survey(
    survey: schemas.SurveyCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    patient = db.query(models.Patient).filter(
        models.Patient.id == survey.patient_id
    ).first()

    if patient is None:
        raise HTTPException(status_code=404, detail="Patient not found")

    if patient.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden: Unauthorized survey creation")

    new_survey = models.Survey(
        patient_id=survey.patient_id,
        symptoms=survey.symptoms,
        disease_history=survey.disease_history,
        medications=survey.medications,
        allergies=survey.allergies,
        pain_level=survey.pain_level,
        duration=survey.duration
    )

    db.add(new_survey)
    db.commit()
    db.refresh(new_survey)

    return new_survey


# =========================================================
# GET USER SURVEYS (SECURED)
# =========================================================

@app.get(
    "/surveys",
    response_model=List[schemas.SurveyResponse]
)
def get_surveys(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(models.Survey).join(models.Patient).filter(
        models.Patient.user_id == current_user.id
    ).all()


# =========================================================
# AI HEALTH ANALYSIS (SECURED + PERMANENT DB MEMORY)
# =========================================================

@app.post(
    "/analyze/{survey_id}",
    response_model=schemas.AnalysisResponse
)
def analyze_patient(
    survey_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    survey = db.query(models.Survey).filter(
        models.Survey.id == survey_id
    ).first()

    if survey is None:
        raise HTTPException(status_code=404, detail="Survey not found")

    if survey.patient.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden: Unauthorized access to survey analysis")

    survey_data = {
        "patient_id": survey.patient_id,
        "symptoms": survey.symptoms,
        "disease_history": survey.disease_history,
        "medical_history": survey.disease_history,
        "medications": survey.medications,
        "allergies": survey.allergies,
        "pain_level": survey.pain_level,
        "duration": survey.duration
    }

    graph_state = {
        "survey": survey_data,
        "medical_context": "",
        "rag_sources": [],
        "diagnosis": {},
        "risk_assessment": {},
        "treatment": {},
        "drug_information": {},
        "patient_explanation": {},
        "memory": {}
    }

    try:
        result = analyze_health(graph_state)
    except Exception as e:
        print("\n========== AI ANALYSIS ERROR ==========\n", str(e), "\n========================================\n")
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")

    memory = result.get("memory", {})
    if isinstance(memory, dict) and "memory" in memory:
        memory = memory.get("memory", {})

    diagnosis_dict = result.get("diagnosis", {})
    risk_dict = result.get("risk_assessment", {})
    treatment_dict = result.get("treatment", {})
    drug_dict = result.get("drug_information", {})
    explanation_dict = result.get("patient_explanation", {})
    rag_info_dict = {
        "medical_context": result.get("medical_context", ""),
        "sources": result.get("rag_sources", [])
    }

    # =====================================================
    # SAVE PERMANENT PATIENT MEMORY & REPORT TO DB
    # =====================================================

    try:
        new_report = models.AnalysisReport(
            patient_id=survey.patient_id,
            survey_id=survey.id,
            diagnosis_data=json.dumps(diagnosis_dict, ensure_ascii=False),
            risk_data=json.dumps(risk_dict, ensure_ascii=False),
            treatment_data=json.dumps(treatment_dict, ensure_ascii=False),
            drug_data=json.dumps(drug_dict, ensure_ascii=False),
            explanation_data=json.dumps(explanation_dict, ensure_ascii=False),
            memory_data=json.dumps(memory, ensure_ascii=False),
            rag_data=json.dumps(rag_info_dict, ensure_ascii=False)
        )
        db.add(new_report)
        db.commit()
    except Exception as db_err:
        print("Failed to store permanent analysis report in DB:", db_err)
        db.rollback()

    return {
        "symptoms": survey.symptoms,
        "disease_history": survey.disease_history,
        "medications": survey.medications,
        "allergies": survey.allergies,
        "pain_level": survey.pain_level,
        "duration": survey.duration,

        "diagnosis": diagnosis_dict,
        "risk_assessment": risk_dict,
        "treatment": treatment_dict,
        "drug_information": drug_dict,
        "patient_explanation": explanation_dict,
        "memory": memory,
        "rag_information": rag_info_dict
    }


# =========================================================
# GET HISTORICAL REPORTS (PATIENT HISTORY)
# =========================================================

@app.get(
    "/reports/patient/{patient_id}",
    response_model=List[schemas.ReportResponse]
)
def get_patient_reports(
    patient_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    patient = db.query(models.Patient).filter(
        models.Patient.id == patient_id
    ).first()

    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    if patient.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden")

    reports = db.query(models.AnalysisReport).filter(
        models.AnalysisReport.patient_id == patient_id
    ).order_by(models.AnalysisReport.created_at.desc()).all()

    response_list = []
    for r in reports:
        survey = r.survey
        response_list.append({
            "id": r.id,
            "patient_id": r.patient_id,
            "survey_id": r.survey_id,
            "symptoms": survey.symptoms if survey else "N/A",
            "disease_history": survey.disease_history if survey else None,
            "medications": survey.medications if survey else None,
            "allergies": survey.allergies if survey else None,
            "pain_level": survey.pain_level if survey else 0,
            "duration": survey.duration if survey else "N/A",
            "diagnosis": json.loads(r.diagnosis_data or "{}"),
            "risk_assessment": json.loads(r.risk_data or "{}"),
            "treatment": json.loads(r.treatment_data or "{}"),
            "drug_information": json.loads(r.drug_data or "{}"),
            "patient_explanation": json.loads(r.explanation_data or "{}"),
            "memory": json.loads(r.memory_data or "{}"),
            "rag_information": json.loads(r.rag_data or "{}"),
            "created_at": r.created_at
        })

    return response_list