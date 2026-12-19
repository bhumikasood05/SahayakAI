from sqlalchemy import (
    Column,
    Integer,
    String,
    ForeignKey,
    DateTime,
    Text
)
from sqlalchemy.orm import relationship
from datetime import datetime, timezone

from app.database import Base


# ==========================================
# USER MODEL
# ==========================================
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False)
    password = Column(String(255), nullable=False)

    patient = relationship(
        "Patient",
        back_populates="user",
        uselist=False,
        cascade="all, delete"
    )


# ==========================================
# PATIENT MODEL
# ==========================================
class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    age = Column(Integer, nullable=False)
    gender = Column(String(20))
    blood_group = Column(String(10))
    medical_history = Column(String(500))
    allergies = Column(String(500))
    current_medications = Column(String(500))
    emergency_contact = Column(String(20))

    user = relationship("User", back_populates="patient")

    surveys = relationship(
        "Survey",
        back_populates="patient",
        cascade="all, delete"
    )

    reports = relationship(
        "AnalysisReport",
        back_populates="patient",
        cascade="all, delete"
    )


# ==========================================
# SURVEY MODEL
# ==========================================
class Survey(Base):
    __tablename__ = "surveys"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(
        Integer,
        ForeignKey("patients.id"),
        nullable=False
    )

    symptoms = Column(String(500), nullable=False)
    disease_history = Column(String(500))
    medications = Column(String(500))
    allergies = Column(String(500))
    pain_level = Column(Integer)
    duration = Column(String(100))
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    patient = relationship("Patient", back_populates="surveys")
    reports = relationship(
        "AnalysisReport",
        back_populates="survey",
        cascade="all, delete"
    )


# ==========================================
# ANALYSIS REPORT / PATIENT MEMORY MODEL
# ==========================================
class AnalysisReport(Base):
    __tablename__ = "analysis_reports"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(
        Integer,
        ForeignKey("patients.id"),
        nullable=False
    )
    survey_id = Column(
        Integer,
        ForeignKey("surveys.id"),
        nullable=False
    )

    diagnosis_data = Column(Text)
    risk_data = Column(Text)
    treatment_data = Column(Text)
    drug_data = Column(Text)
    explanation_data = Column(Text)
    memory_data = Column(Text)
    rag_data = Column(Text)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    patient = relationship("Patient", back_populates="reports")
    survey = relationship("Survey", back_populates="reports")