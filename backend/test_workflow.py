import sys
import os
import json

# Add backend directory to sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.graph.graph_router import analyze_health
from app.schemas import AnalysisResponse

def test_full_workflow():
    print("Testing SahayakAI Multi-Agent Workflow...")

    sample_survey = {
        "patient_id": 1,
        "symptoms": "fever and persistent cough",
        "disease_history": "hypertension",
        "medical_history": "hypertension",
        "medications": "dolo 650",
        "allergies": "dust",
        "pain_level": 4,
        "duration": "5 Days"
    }

    initial_state = {
        "survey": sample_survey,
        "medical_context": "",
        "diagnosis": {},
        "risk_assessment": {},
        "treatment": {},
        "drug_information": {},
        "patient_explanation": {},
        "memory": {}
    }

    print("\nRunning LangGraph workflow...")
    result = analyze_health(initial_state)

    print("\n--- Workflow Execution Output ---")
    print("Keys in result:", list(result.keys()))

    memory = result.get("memory", {})
    if isinstance(memory, dict) and "memory" in memory:
        memory = memory.get("memory", {})

    api_response = {
        "symptoms": sample_survey["symptoms"],
        "disease_history": sample_survey["disease_history"],
        "medications": sample_survey["medications"],
        "allergies": sample_survey["allergies"],
        "pain_level": sample_survey["pain_level"],
        "duration": sample_survey["duration"],

        "diagnosis": result.get("diagnosis", {}),
        "risk_assessment": result.get("risk_assessment", {}),
        "treatment": result.get("treatment", {}),
        "drug_information": result.get("drug_information", {}),
        "patient_explanation": result.get("patient_explanation", {}),
        "memory": memory,
        "rag_information": {
            "medical_context": result.get("medical_context", "")
        }
    }

    print("\nValidating Pydantic Serialization (schemas.AnalysisResponse)...")
    validated = AnalysisResponse(**api_response)
    print("Pydantic validation SUCCESSFUL! No circular references detected.")

    print("\n--- Memory Agent Output Check ---")
    print("Memory Symptoms:", validated.memory.get("symptoms"))
    print("Memory History:", validated.memory.get("medical_history"))
    print("Memory Medications:", validated.memory.get("medications"))
    print("Memory Allergies:", validated.memory.get("allergies"))

    print("\n--- Diagnosis Output Check ---")
    print("Diagnosis conditions:", validated.diagnosis.get("possible_conditions") or validated.diagnosis.get("conditions"))

    print("\n--- Drug Information Output Check ---")
    print("Drug info keys:", list(validated.drug_information.keys()))

    print("\nTest completed successfully!")

if __name__ == "__main__":
    test_full_workflow()
