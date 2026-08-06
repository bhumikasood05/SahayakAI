from app.agents.rag_agent import rag_agent
from app.agents.diagnosis_agent import diagnosis_agent
from app.agents.risk_agent import risk_agent
from app.agents.treatment_agent import treatment_agent
from app.agents.drug_agent import drug_agent
from app.agents.explanation_agent import explanation_agent
from app.agents.memory_agent import memory_agent


# ==========================================
# RAG NODE
# ==========================================

def rag_node(state):
    try:
        rag_output = rag_agent(state)
        if isinstance(rag_output, dict):
            ctx = rag_output.get("context", "")
            srcs = rag_output.get("sources", [])
            state["medical_context"] = ctx
            state["rag_sources"] = srcs
            state["rag_information"] = {
                "medical_context": ctx,
                "sources": srcs
            }
        else:
            ctx = str(rag_output)
            state["medical_context"] = ctx
            state["rag_sources"] = []
            state["rag_information"] = {
                "medical_context": ctx,
                "sources": []
            }
    except Exception as e:
        print("RAG Agent Error:", e)
        state["medical_context"] = ""
        state["rag_sources"] = []
        state["rag_information"] = {
            "medical_context": "",
            "sources": []
        }

    return state


# ==========================================
# DIAGNOSIS NODE
# ==========================================

def diagnosis_node(state):
    try:
        diagnosis = diagnosis_agent(state)
        if not isinstance(diagnosis, dict):
            diagnosis = {}

        state["diagnosis"] = diagnosis

    except Exception as e:
        print("Diagnosis Agent Error:", e)
        state["diagnosis"] = {
            "possible_conditions": [],
            "conditions": [],
            "reasoning": [f"Error executing diagnosis node: {str(e)}"],
            "warning_signs": [],
            "next_steps": []
        }

    return state


# ==========================================
# RISK NODE
# ==========================================

def risk_node(state):
    try:
        risk = risk_agent(state)
        if not isinstance(risk, dict):
            risk = {}

        state["risk_assessment"] = risk

    except Exception as e:
        print("Risk Agent Error:", e)
        state["risk_assessment"] = {
            "risk_level": "Moderate",
            "level": "Moderate",
            "risk_score": 5,
            "score": 5,
            "reasoning": [f"Error executing risk node: {str(e)}"],
            "immediate_attention": "Monitor symptoms and consult a healthcare professional.",
            "emergency_warning_signs": []
        }

    return state


# ==========================================
# TREATMENT NODE
# ==========================================

def treatment_node(state):
    try:
        treatment = treatment_agent(state)
        if not isinstance(treatment, dict):
            treatment = {}

        state["treatment"] = treatment

    except Exception as e:
        print("Treatment Agent Error:", e)
        state["treatment"] = {
            "general_care": [],
            "lifestyle_suggestions": [],
            "monitoring_advice": [],
            "doctor_consultation": [],
            "emergency_signs": []
        }

    return state


# ==========================================
# DRUG NODE
# ==========================================

def drug_node(state):
    try:
        drug_information = drug_agent(state)

        if isinstance(drug_information, list):
            state["drug_information"] = {
                "medications": drug_information,
                "safety_concerns": [],
                "allergy_precautions": [],
                "doctor_questions": []
            }
        elif isinstance(drug_information, dict):
            state["drug_information"] = drug_information
        else:
            state["drug_information"] = {
                "medications": [],
                "safety_concerns": [],
                "allergy_precautions": [],
                "doctor_questions": []
            }

    except Exception as e:
        print("Drug Agent Error:", e)
        state["drug_information"] = {
            "medications": [],
            "safety_concerns": [str(e)],
            "allergy_precautions": [],
            "doctor_questions": []
        }

    return state


# ==========================================
# EXPLANATION NODE
# ==========================================

def explanation_node(state):
    try:
        explanation = explanation_agent(state)
        if not isinstance(explanation, dict):
            explanation = {}

        state["patient_explanation"] = explanation

    except Exception as e:
        print("Explanation Agent Error:", e)
        state["patient_explanation"] = {
            "simple_explanation": "Consult a healthcare professional.",
            "severity_explanation": "Evaluation required.",
            "important_points": [],
            "when_to_seek_help": []
        }

    return state


# ==========================================
# MEMORY NODE
# ==========================================

def memory_node(state):
    try:
        memory = memory_agent(state)
        if not isinstance(memory, dict):
            memory = {}

        state["memory"] = memory

    except Exception as e:
        print("Memory Agent Error:", e)
        state["memory"] = {}

    return state