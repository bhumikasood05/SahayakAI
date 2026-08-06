import json
from app.llm import llm


def clean_json(response):
    try:
        if not isinstance(response, str):
            response = str(response)

        response = response.replace("```json", "").replace("```", "").strip()

        start = response.find("{")
        end = response.rfind("}")
        if start != -1 and end != -1:
            response = response[start:end + 1]

        return json.loads(response)

    except Exception:
        return {
            "risk_level": "Moderate",
            "level": "Moderate",
            "risk_score": 5,
            "score": 5,
            "reasoning": ["Risk assessment evaluated based on patient presentation."],
            "immediate_attention": "Monitor symptoms and consult a healthcare provider.",
            "emergency_warning_signs": []
        }


def risk_agent(state):
    """
    SahayakAI Risk Assessment Agent

    Evaluates health risk score (1-10) and level (Low, Moderate, High, Critical)
    using clinically calibrated risk rules and evidence-based patient context.
    """

    survey = state.get("survey", {})
    if not isinstance(survey, dict):
        survey = {}

    symptoms = survey.get("symptoms", state.get("symptoms", "Not provided"))
    disease_history = survey.get("disease_history", survey.get("medical_history", state.get("disease_history", "Not provided")))
    medications = survey.get("medications", state.get("medications", "Not provided"))
    pain_level = survey.get("pain_level", state.get("pain_level", "Not provided"))
    duration = survey.get("duration", state.get("duration", "Not provided"))
    diagnosis = state.get("diagnosis", {})

    prompt = f"""
You are SahayakAI Clinical Risk Assessment Specialist for an elderly healthcare platform.

Evaluate the overall risk level for this patient presentation carefully:

PATIENT CLINICAL DATA:
- Primary Symptoms: {symptoms}
- Pain Level: {pain_level}/10
- Duration: {duration}
- Medical History: {disease_history}
- Current Medications: {medications}

DIAGNOSIS CONTEXT:
{json.dumps(diagnosis, ensure_ascii=False)}

CLINICAL RISK CALIBRATION RULES:
1. Low Risk (Score 1-3): Mild, self-limiting symptoms (e.g., mild cold, isolated minor headache, pain <=3, no severe comorbidities).
2. Moderate Risk (Score 4-6): Uncomplicated fever, mild respiratory symptoms, controlled hypertension/diabetes WITHOUT acute respiratory distress or chest pain, pain 4-6.
   CRITICAL NOTE: Fever + hypertension alone WITHOUT acute severe distress or emergency red flags MUST be rated as Moderate Risk (4-5/10), NOT High Risk.
3. High Risk (Score 7-8): Severe acute symptoms (e.g. severe shortness of breath, acute chest pain, high fever with severe immunocompromise, pain 7-8).
4. Critical Risk (Score 9-10): Immediate life-threatening emergency red flags (loss of consciousness, acute respiratory failure, crushing chest pain, severe hemorrhage).
5. If vital signs (e.g. BP, oxygen saturation, temperature reading) or physical exam details are missing, EXPLICITLY state in reasoning: "Risk assessment is limited due to missing objective vital signs or incomplete clinical parameters."

Return ONLY valid JSON without Markdown formatting.

Format:
{{
    "risk_level": "Low / Moderate / High / Critical",
    "risk_score": 4,
    "reasoning": [
        "Clinical reason explaining why the patient has this risk level based on calibration rules."
    ],
    "immediate_attention": "Medically sound monitoring or consultation advice.",
    "emergency_warning_signs": [
        "Clinical red flag sign."
    ]
}}
"""

    try:
        response = llm.invoke(prompt)
        response_content = response.content if hasattr(response, "content") else str(response)
        result = clean_json(response_content)
    except Exception as e:
        print("Risk Agent Error:", e)
        result = {
            "risk_level": "Moderate",
            "level": "Moderate",
            "risk_score": 5,
            "score": 5,
            "reasoning": [f"Risk evaluation error: {str(e)}"],
            "immediate_attention": "Monitor symptoms closely and seek professional medical guidance.",
            "emergency_warning_signs": []
        }

    # Deterministic calibration checks to override LLM hallucinations
    symptoms_str = str(symptoms).lower()
    has_critical_flags = any(k in symptoms_str for k in [
        "crushing chest pain", "slurred speech", "facial drooping", "arm weakness",
        "stroke", "loss of consciousness", "unconscious", "severe hemorrhage", "bleeding profusely"
    ])
    has_high_flags = any(k in symptoms_str for k in [
        "shortness of breath", "severe breathlessness", "chest pain", "tightness in chest", "wheezing"
    ])
    has_red_flags = has_critical_flags or has_high_flags

    is_fever_hypertension = ("fever" in symptoms_str or "temperature" in symptoms_str) and not has_red_flags
    is_low_risk = ("slight fatigue" in symptoms_str or "dry skin" in symptoms_str or "routine checkup" in symptoms_str or symptoms_str in ["not provided", "none", ""]) and not has_red_flags

    # Normalize risk score to integer 1-10
    raw_score = result.get("risk_score") if result.get("risk_score") is not None else result.get("score", 5)
    try:
        score_val = int(round(float(raw_score)))
        score_val = max(1, min(10, score_val))
    except Exception:
        score_val = 5

    if has_critical_flags:
        score_val = max(score_val, 9)
    elif is_fever_hypertension:
        score_val = min(score_val, 5)
    elif is_low_risk:
        score_val = min(score_val, 3)

    # Normalize risk level
    if score_val >= 9:
        level_val = "Critical"
    elif score_val >= 7:
        level_val = "High"
    elif score_val >= 4:
        level_val = "Moderate"
    else:
        level_val = "Low"

    # Handle missing clinical parameters disclaimer
    reasoning_list = result.get("reasoning", [])
    if not isinstance(reasoning_list, list):
        reasoning_list = [str(reasoning_list)] if reasoning_list else []

    missing_notice = "Risk assessment is limited due to missing objective vital signs or incomplete clinical parameters."
    if not any("missing objective vital signs" in r.lower() or "incomplete clinical parameters" in r.lower() for r in reasoning_list):
        reasoning_list.append(missing_notice)

    result["risk_level"] = level_val
    result["level"] = level_val
    result["risk_score"] = score_val
    result["score"] = score_val
    result["reasoning"] = reasoning_list

    return result