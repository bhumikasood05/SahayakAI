def memory_agent(state):
    """
    SahayakAI Memory Agent

    Extracts and stores important patient information for future reference.
    """

    # ==========================================
    # GET SURVEY DATA
    # ==========================================

    survey = state.get("survey", {})
    if not isinstance(survey, dict):
        survey = {}

    diagnosis = state.get("diagnosis", {})
    if not isinstance(diagnosis, dict):
        diagnosis = {}

    risk = state.get("risk_assessment", {})
    if not isinstance(risk, dict):
        risk = {}

    # ==========================================
    # PATIENT INFORMATION FROM SURVEY
    # ==========================================

    symptoms = (
        survey.get("symptoms")
        or state.get("symptoms")
        or "Not provided"
    )

    medical_history = (
        survey.get("disease_history")
        or survey.get("medical_history")
        or state.get("disease_history")
        or state.get("medical_history")
        or "Not provided"
    )

    medications = (
        survey.get("medications")
        or state.get("medications")
        or "Not provided"
    )

    allergies = (
        survey.get("allergies")
        or state.get("allergies")
        or "Not provided"
    )

    duration = (
        survey.get("duration")
        or state.get("duration")
        or "Not provided"
    )

    pain_level = (
        survey.get("pain_level")
        if survey.get("pain_level") is not None
        else state.get("pain_level", "Not provided")
    )


    # ==========================================
    # POSSIBLE CONDITIONS & RISK
    # ==========================================

    conditions = (
        diagnosis.get("conditions")
        or diagnosis.get("possible_conditions")
        or []
    )

    if not isinstance(conditions, list):
        conditions = []

    risk_level = (
        risk.get("level")
        or risk.get("risk_level")
        or "Unknown"
    )

    warning_signs = (
        diagnosis.get("warning_signs")
        or risk.get("warning_signs")
        or risk.get("emergency_warning_signs")
        or []
    )

    if isinstance(warning_signs, str):
        warning_signs = [warning_signs]
    elif not isinstance(warning_signs, list):
        warning_signs = []


    # ==========================================
    # FINAL MEMORY DICTIONARY
    # ==========================================

    memory_data = {
        "symptoms": symptoms,
        "medical_history": medical_history,
        "disease_history": medical_history,
        "possible_conditions": conditions,
        "risk_level": risk_level,
        "medications": medications,
        "allergies": allergies,
        "duration": duration,
        "pain_level": pain_level,
        "important_warning_signs": warning_signs
    }


    # ==========================================
    # DEBUG
    # ==========================================

    print("\n========== PATIENT MEMORY ==========")
    print("Symptoms:", symptoms)
    print("Medical History:", medical_history)
    print("Medications:", medications)
    print("Allergies:", allergies)
    print("Duration:", duration)
    print("Pain Level:", pain_level)
    print("Risk Level:", risk_level)
    print("Possible Conditions:", conditions)
    print("====================================\n")

    return memory_data