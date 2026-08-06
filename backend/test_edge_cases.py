import sys
import os
import json

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.graph.graph_router import analyze_health
from app.schemas import AnalysisResponse
from app.agents.diagnosis_agent import normalize_confidence

def test_confidence_normalization():
    print("=== Testing Confidence Normalization ===")
    assert normalize_confidence(0.7) == 70, f"Expected 70, got {normalize_confidence(0.7)}"
    assert normalize_confidence(0.85) == 85, f"Expected 85, got {normalize_confidence(0.85)}"
    assert normalize_confidence(75) == 75, f"Expected 75, got {normalize_confidence(75)}"
    assert normalize_confidence("90%") == 90, f"Expected 90, got {normalize_confidence('90%')}"
    print("Confidence normalization passed!")

def test_missing_optional_fields():
    print("\n=== Testing Edge Case: Missing Optional Fields ===")
    minimal_survey = {
        "patient_id": 1,
        "symptoms": "Mild headache",
        "disease_history": "",
        "medical_history": "",
        "medications": "",
        "allergies": "",
        "pain_level": 2,
        "duration": "1 Day"
    }

    initial_state = {
        "survey": minimal_survey,
        "medical_context": "",
        "rag_sources": [],
        "diagnosis": {},
        "risk_assessment": {},
        "treatment": {},
        "drug_information": {},
        "patient_explanation": {},
        "memory": {}
    }

    result = analyze_health(initial_state)

    memory = result.get("memory", {})
    assert memory.get("symptoms") == "Mild headache"
    assert memory.get("medications") in ["Not provided", ""]
    assert memory.get("allergies") in ["Not provided", ""]

    api_response = {
        "symptoms": minimal_survey["symptoms"],
        "disease_history": minimal_survey["disease_history"],
        "medications": minimal_survey["medications"],
        "allergies": minimal_survey["allergies"],
        "pain_level": minimal_survey["pain_level"],
        "duration": minimal_survey["duration"],
        "diagnosis": result.get("diagnosis", {}),
        "risk_assessment": result.get("risk_assessment", {}),
        "treatment": result.get("treatment", {}),
        "drug_information": result.get("drug_information", {}),
        "patient_explanation": result.get("patient_explanation", {}),
        "memory": memory,
        "rag_information": {
            "medical_context": result.get("medical_context", ""),
            "sources": result.get("rag_sources", [])
        }
    }

    validated = AnalysisResponse(**api_response)
    print("Minimal survey state executed and serialized successfully!")

def test_high_risk_multi_symptom():
    print("\n=== Testing Edge Case: High Risk Multi-Symptom ===")
    critical_survey = {
        "patient_id": 1,
        "symptoms": "Chest pain, shortness of breath, dizziness",
        "disease_history": "Coronary artery disease, Hypertension, Type 2 Diabetes",
        "medications": "Aspirin 75mg, Metformin 500mg, Atorvastatin 20mg",
        "allergies": "Penicillin",
        "pain_level": 9,
        "duration": "2 Hours"
    }

    initial_state = {
        "survey": critical_survey,
        "medical_context": "",
        "rag_sources": [],
        "diagnosis": {},
        "risk_assessment": {},
        "treatment": {},
        "drug_information": {},
        "patient_explanation": {},
        "memory": {}
    }

    result = analyze_health(initial_state)
    risk_data = result.get("risk_assessment", {})
    risk_lvl = risk_data.get("risk_level") or risk_data.get("level")

    print(f"Detected Risk Level for Critical Symptoms: {risk_lvl}")
    print(f"Risk Score: {risk_data.get('risk_score')}/10")
    print(f"RAG Sources retrieved: {len(result.get('rag_sources', []))}")

    assert risk_lvl in ["High", "Critical", "Moderate"], f"Unexpected risk level {risk_lvl}"
    print("Critical survey executed and validated successfully!")

if __name__ == "__main__":
    test_confidence_normalization()
    test_missing_optional_fields()
    test_high_risk_multi_symptom()
    print("\nAll edge-case tests passed successfully!")
