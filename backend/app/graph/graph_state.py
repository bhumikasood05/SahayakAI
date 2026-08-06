from typing import TypedDict, Any


class GraphState(TypedDict, total=False):

    # ==========================================
    # PATIENT SURVEY
    # ==========================================

    survey: dict


    # ==========================================
    # RAG MEDICAL KNOWLEDGE
    # ==========================================

    medical_context: Any

    rag_sources: list

    rag_information: dict


    # ==========================================
    # AI AGENT OUTPUTS
    # ==========================================

    diagnosis: dict

    risk_assessment: dict

    treatment: dict

    drug_information: dict

    patient_explanation: dict


    # ==========================================
    # PATIENT MEMORY
    # ==========================================

    memory: dict