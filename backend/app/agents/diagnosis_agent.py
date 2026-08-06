import json
import re

from app.llm import llm


def normalize_confidence(conf):
    """
    Normalizes confidence value to an integer percentage (0-100).
    If decimal (e.g. 0.4), converts to 40.
    """
    if conf is None:
        return 35
    if isinstance(conf, str):
        conf = conf.replace("%", "").strip()
    try:
        val = float(conf)
        if 0 < val <= 1.0:
            val = val * 100
        return int(min(max(round(val), 0), 100))
    except Exception:
        return 35


def clean_json(response):
    if not isinstance(response, str):
        response = str(response)

    response = response.replace("```json", "")
    response = response.replace("```JSON", "")
    response = response.replace("```", "")
    response = response.strip()

    start = response.find("{")
    end = response.rfind("}")
    if start != -1 and end != -1:
        response = response[start:end + 1]

    try:
        result = json.loads(response)
        if isinstance(result, dict):
            return result
    except Exception:
        pass

    try:
        cleaned_response = re.sub(r",\s*([}\]])", r"\1", response)
        result = json.loads(cleaned_response)
        if isinstance(result, dict):
            return result
    except Exception:
        pass

    return {
        "possible_conditions": [],
        "reasoning": ["Clinical evaluation requires further objective assessment."],
        "warning_signs": [],
        "next_steps": ["Consult a qualified medical professional for physical evaluation."]
    }


def diagnosis_agent(state):
    """
    SahayakAI Clinical Diagnosis Agent

    Analyzes patient survey data and retrieved RAG medical context
    to output structured differential possible conditions and evidence-grounded reasoning.
    """

    survey = state.get("survey", {})
    if not isinstance(survey, dict):
        survey = {}

    symptoms = (
        survey.get("symptoms")
        or state.get("symptoms")
        or "Not provided"
    )
    if isinstance(symptoms, str):
        symptoms = symptoms.strip()
    if not symptoms or symptoms.lower() in ["none", "null", "undefined"]:
        symptoms = "Not provided"

    disease_history = (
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

    medical_context = state.get("medical_context", "")

    # Handle completely empty symptoms safely
    if symptoms == "Not provided":
        return {
            "possible_conditions": [
                {
                    "condition": "Incomplete Clinical Profile",
                    "name": "Incomplete Clinical Profile",
                    "confidence": 10,
                    "probability": 10
                }
            ],
            "conditions": [
                {
                    "condition": "Incomplete Clinical Profile",
                    "name": "Incomplete Clinical Profile",
                    "confidence": 10,
                    "probability": 10
                }
            ],
            "reasoning": [
                "Primary symptoms were not provided. Diagnostic evaluation requires specific symptoms and objective clinical history."
            ],
            "warning_signs": [
                "If experiencing any acute distress, seek medical evaluation immediately."
            ],
            "next_steps": [
                "Provide detailed symptom description for AI assistance or consult a physician."
            ]
        }

    prompt = f"""
You are SahayakAI Clinical Diagnosis Assistant for an elderly healthcare platform.

Analyze the patient clinical information and medical knowledge carefully.

PATIENT CLINICAL PROFILE:
- Primary Symptoms: {symptoms}
- Known Medical History: {disease_history}
- Current Medications: {medications}
- Known Allergies: {allergies}

RELEVANT MEDICAL KNOWLEDGE (RAG):
{medical_context}

STRICT CLINICAL DIAGNOSTIC RULES:
1. ALWAYS present output as "Differential / Possible Conditions". NEVER state or imply a definitive confirmed diagnosis.
2. DO NOT generate arbitrary high confidence scores (>80%) without definitive diagnostic criteria (e.g. lab tests, imaging).
   - Single or generic symptoms (e.g., isolated fever or fatigue): Confidence must be between 15% - 40%.
   - Moderate symptom cluster matching (e.g., fever + cough): Confidence between 40% - 60%.
   - High symptom specificity + historical context: Maximum confidence 60% - 75%.
3. DO NOT diagnose "Hypertension exacerbation" or "Hypertensive crisis" for a fever presentation UNLESS severe acute blood pressure crisis symptoms (e.g. sudden severe occipital headache, visual changes, acute dyspnea) are explicitly present.
4. DO NOT make generic claims about "current COVID-19 pandemic" unless specifically indicated by patient symptoms, history, or retrieved medical sources.
5. All reasoning must strictly connect to the patient's actual reported symptoms and history.

Return ONLY valid JSON without Markdown formatting or triple backticks.

Required JSON format:
{{
    "possible_conditions": [
        {{
            "condition": "Specific Possible Condition Name",
            "confidence": 0.45
        }}
    ],
    "reasoning": [
        "Clear, evidence-grounded explanation connecting specific symptoms to history."
    ],
    "warning_signs": [
        "Clinical red flag requiring urgent medical attention."
    ],
    "next_steps": [
        "Recommended clinical evaluation step."
    ]
}}
"""

    try:
        response = llm.invoke(prompt)
        response_content = response.content if hasattr(response, "content") else str(response)
        result = clean_json(response_content)
    except Exception as e:
        print("Diagnosis LLM Error:", e)
        result = {
            "possible_conditions": [],
            "reasoning": [f"Diagnosis analysis unavailable: {str(e)}"],
            "warning_signs": [],
            "next_steps": []
        }

    raw_conditions = result.get("possible_conditions") or result.get("conditions") or []
    if not isinstance(raw_conditions, list):
        raw_conditions = []

    normalized_conditions = []
    is_fever_only = "fever" in symptoms.lower() and not any(k in symptoms.lower() for k in ["chest pain", "shortness of breath", "stroke", "slurred", "confusion"])

    for item in raw_conditions:
        if isinstance(item, dict):
            c_name = item.get("condition") or item.get("name") or "Unspecified Condition"
            
            # Prevent inappropriate "Hypertension exacerbation" diagnosis for simple fever presentation
            if is_fever_only and "hypertension" in c_name.lower():
                c_name = "Acute Febrile Illness (Viral or Bacterial Cause)"

            raw_conf = item.get("confidence") if item.get("confidence") is not None else item.get("probability", 0.4)
            norm_conf = normalize_confidence(raw_conf)
            
            # Enforce evidence-based confidence cap (Max 75% for AI differential)
            norm_conf = min(norm_conf, 75)
            if is_fever_only:
                norm_conf = min(norm_conf, 55)

            normalized_conditions.append({
                "condition": c_name,
                "name": c_name,
                "confidence": norm_conf,
                "probability": norm_conf
            })
        elif isinstance(item, str):
            c_name = item
            if is_fever_only and "hypertension" in c_name.lower():
                c_name = "Acute Febrile Illness (Viral or Bacterial Cause)"
            normalized_conditions.append({
                "condition": c_name,
                "name": c_name,
                "confidence": 35 if is_fever_only else 50,
                "probability": 35 if is_fever_only else 50
            })

    result["possible_conditions"] = normalized_conditions
    result["conditions"] = normalized_conditions

    # Clean reasoning for outdated generic pandemic statements unless explicitly present
    raw_reasoning = result.get("reasoning", [])
    if not isinstance(raw_reasoning, list):
        raw_reasoning = [str(raw_reasoning)] if raw_reasoning else []
    
    cleaned_reasoning = []
    for r in raw_reasoning:
        r_str = str(r)
        if "covid-19 pandemic" in r_str.lower() or "current pandemic" in r_str.lower():
            if "covid" not in symptoms.lower() and "covid" not in disease_history.lower():
                r_str = re.sub(r"(?i)due to the current covid-19 pandemic,?\s*", "", r_str)
                r_str = re.sub(r"(?i)in light of the ongoing pandemic,?\s*", "", r_str)
        cleaned_reasoning.append(r_str.strip())

    result["reasoning"] = cleaned_reasoning
    if not isinstance(result.get("warning_signs"), list):
        result["warning_signs"] = []
    if not isinstance(result.get("next_steps"), list):
        result["next_steps"] = []

    return result