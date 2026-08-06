from app.groq import analyze_with_groq
import json
import re


def clean_json_response(response):
    """
    Clean and safely parse AI JSON response.
    """

    if not response:
        return {}

    response = str(response).strip()

    # Remove markdown code blocks
    response = re.sub(
        r"```json\s*",
        "",
        response,
        flags=re.IGNORECASE
    )

    response = re.sub(
        r"```\s*",
        "",
        response
    )

    response = response.strip()

    # Find JSON object if AI adds extra text
    start = response.find("{")
    end = response.rfind("}")

    if start != -1 and end != -1:
        response = response[start:end + 1]

    try:
        result = json.loads(response)
        if isinstance(result, dict):
            return result

    except Exception as e:
        print("Treatment JSON parsing error:", e)

    # Safe fallback
    return {
        "general_care": [
            "Keep the patient comfortable and well hydrated.",
            "Encourage adequate rest.",
            "Monitor the patient's symptoms regularly."
        ],
        "lifestyle_suggestions": [
            "Avoid strenuous physical activity.",
            "Maintain a healthy and balanced diet."
        ],
        "monitoring_advice": [
            "Monitor symptoms regularly.",
            "Watch for any worsening of the patient's condition."
        ],
        "doctor_consultation": [
            "Consult a healthcare professional if symptoms worsen.",
            "Seek medical advice for persistent or concerning symptoms."
        ],
        "emergency_signs": [
            "Severe difficulty breathing.",
            "Chest pain or pressure.",
            "Sudden confusion or loss of consciousness."
        ]
    }


def treatment_agent(state):
    """
    SahayakAI Treatment Recommendation Agent.

    Generates general and safe healthcare guidance
    for elderly patients.
    """

    survey = state.get("survey", {})
    if not isinstance(survey, dict):
        survey = {}

    symptoms = survey.get(
        "symptoms",
        state.get("symptoms", "Not provided")
    )

    diagnosis = state.get(
        "diagnosis",
        {}
    )

    medical_context = state.get(
        "medical_context",
        "No medical context available"
    )

    disease_history = survey.get(
        "disease_history",
        survey.get("medical_history", state.get("disease_history", "Not provided"))
    )

    medications = survey.get(
        "medications",
        state.get("medications", "Not provided")
    )

    allergies = survey.get(
        "allergies",
        state.get("allergies", "Not provided")
    )


    # ==========================================
    # AI PROMPT
    # ==========================================

    prompt = f"""
You are SahayakAI Treatment Recommendation Agent for an elderly healthcare platform.

Your task is to provide GENERAL, SAFE HEALTHCARE GUIDANCE.

STRICT SAFETY RULES:
1. You are NOT a medical doctor. DO NOT prescribe prescription medications.
2. DO NOT recommend medicine dosages or urge starting/stopping prescription treatments.
3. Recommendations MUST be general self-care (hydration, rest, symptom monitoring, lifestyle adjustment).
4. Clearly state when professional clinical evaluation is required.
5. All recommendations MUST directly relate to the patient's actual reported symptoms and history.

PATIENT CLINICAL PROFILE:
- Symptoms: {symptoms}
- Disease History: {disease_history}
- Current Medications: {medications}
- Known Allergies: {allergies}

POSSIBLE CONDITIONS (DIFFERENTIAL):
{json.dumps(diagnosis, ensure_ascii=False)}

RELEVANT MEDICAL KNOWLEDGE:
{medical_context}

Return ONLY valid JSON without Markdown formatting.

Required JSON format:
{{
    "general_care": [
        "Safe general supportive care recommendation"
    ],
    "lifestyle_suggestions": [
        "Practical supportive lifestyle suggestion"
    ],
    "monitoring_advice": [
        "Specific symptom or sign to monitor closely"
    ],
    "doctor_consultation": [
        "Clear recommendation on when to consult a physician"
    ],
    "emergency_signs": [
        "Urgent red flag requiring immediate emergency evaluation"
    ]
}}
"""


    try:
        response = analyze_with_groq(prompt)
        treatment_result = clean_json_response(response)
    except Exception as e:
        print("Treatment Agent Error:", e)
        treatment_result = clean_json_response("")

    treatment_result.setdefault("general_care", [])
    treatment_result.setdefault("lifestyle_suggestions", [])
    treatment_result.setdefault("monitoring_advice", [])
    treatment_result.setdefault("doctor_consultation", [])
    treatment_result.setdefault("emergency_signs", [])

    return treatment_result