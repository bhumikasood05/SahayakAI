from pydantic import BaseModel, EmailStr
from typing import Optional, Dict, Any, List
from datetime import datetime


# ==================================================
# USER SCHEMAS
# ==================================================

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str


# ==================================================
# PATIENT SCHEMAS
# ==================================================

class PatientCreate(BaseModel):
    user_id: Optional[int] = None
    age: int
    gender: str
    blood_group: Optional[str] = None
    medical_history: Optional[str] = None
    allergies: Optional[str] = None
    current_medications: Optional[str] = None
    emergency_contact: Optional[str] = None


class PatientUpdate(BaseModel):
    age: int
    gender: str
    blood_group: Optional[str] = None
    medical_history: Optional[str] = None
    allergies: Optional[str] = None
    current_medications: Optional[str] = None
    emergency_contact: Optional[str] = None


class PatientResponse(BaseModel):
    id: int
    user_id: int
    age: int
    gender: str
    blood_group: Optional[str] = None
    medical_history: Optional[str] = None
    allergies: Optional[str] = None
    current_medications: Optional[str] = None
    emergency_contact: Optional[str] = None

    class Config:
        from_attributes = True


# ==================================================
# SURVEY SCHEMAS
# ==================================================

class SurveyCreate(BaseModel):
    patient_id: int
    symptoms: str
    disease_history: Optional[str] = None
    medications: Optional[str] = None
    allergies: Optional[str] = None
    pain_level: int
    duration: str


class SurveyUpdate(BaseModel):
    symptoms: str
    disease_history: Optional[str] = None
    medications: Optional[str] = None
    allergies: Optional[str] = None
    pain_level: int
    duration: str


class SurveyResponse(BaseModel):
    id: int
    patient_id: int
    symptoms: str
    disease_history: Optional[str] = None
    medications: Optional[str] = None
    allergies: Optional[str] = None
    pain_level: int
    duration: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ==================================================
# LANGGRAPH AI RESPONSE
# ==================================================

class AnalysisResponse(BaseModel):
    symptoms: str
    disease_history: Optional[str] = None
    medications: Optional[str] = None
    allergies: Optional[str] = None
    pain_level: Optional[int] = 0
    duration: Optional[str] = "Not provided"

    diagnosis: Dict[str, Any]
    risk_assessment: Dict[str, Any]
    treatment: Dict[str, Any]
    drug_information: Dict[str, Any]
    patient_explanation: Dict[str, Any]
    memory: Dict[str, Any]
    rag_information: Dict[str, Any]


class ReportResponse(BaseModel):
    id: int
    patient_id: int
    survey_id: int
    symptoms: str
    disease_history: Optional[str] = None
    medications: Optional[str] = None
    allergies: Optional[str] = None
    pain_level: Optional[int] = 0
    duration: Optional[str] = "Not provided"

    diagnosis: Dict[str, Any]
    risk_assessment: Dict[str, Any]
    treatment: Dict[str, Any]
    drug_information: Dict[str, Any]
    patient_explanation: Dict[str, Any]
    memory: Dict[str, Any]
    rag_information: Dict[str, Any]
    created_at: datetime