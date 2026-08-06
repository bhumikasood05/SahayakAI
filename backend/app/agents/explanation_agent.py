from app.groq import analyze_with_groq
import json
import re


def clean_json_response(response):
    """
    Clean and safely parse AI JSON response.
    """

    if not response:
        return {
            "simple_explanation": "The patient's symptoms may have several possible causes. A healthcare professional should evaluate the symptoms and provide appropriate medical advice.",
            "severity_explanation": "The seriousness of the condition depends on the patient's symptoms, medical history, and examination.",
            "important_points": ["Follow the healthcare professional's advice.", "Monitor symptoms regularly."],
            "when_to_seek_help": ["Seek immediate medical attention for severe chest pain, difficulty breathing, or sudden confusion."]
        }

    response = str(response).strip()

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

    start = response.find("{")
    end = response.rfind("}")

    if start != -1 and end != -1:
        response = response[start:end + 1]

    try:
        result = json.loads(response)
        if isinstance(result, dict):
            return result

    except Exception as e:
        print("Explanation JSON parsing error:", e)

    return {
        "simple_explanation": "The patient's symptoms should be evaluated by a healthcare professional.",
        "severity_explanation": "The seriousness of the condition depends on the patient's symptoms and medical history.",
        "important_points": ["Keep a record of medical symptoms and history."],
        "when_to_seek_help": ["Consult a doctor if symptoms worsen."]
    }


def explanation_agent(state):
    """
    SahayakAI Patient Explanation Agent.

    Converts medical analysis into a simple, elderly-friendly structured explanation.
    """

    survey = state.get("survey", {})
    if not isinstance(survey, dict):
        survey = {}

    diagnosis = state.get("diagnosis", {})
    risk_assessment = state.get("risk_assessment", {})
    treatment = state.get("treatment", {})

    symptoms = survey.get(
        "symptoms",
        state.get("symptoms", "Not provided")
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

    prompt = f"""
You are SahayakAI Patient Explanation Specialist.

Your task is to explain the clinical analysis in simple, empathetic, clear language suitable for an elderly patient and their caregiver.

RULES:
1. Explain that the AI has identified "Possible Conditions" for discussion with a doctor, NOT confirmed diagnoses.
2. Clearly explain the risk assessment and why monitoring or medical consultation is advised.
3. DO NOT mention generic "current COVID-19 pandemic" claims unless specifically indicated by the patient's symptoms or clinical data.
4. Keep tone compassionate, reassuring, clear, and easy to understand.

PATIENT CLINICAL PROFILE:
- Symptoms: {symptoms}
- Disease History: {disease_history}
- Current Medications: {medications}
- Known Allergies: {allergies}

AI DIAGNOSIS INFORMATION (DIFFERENTIAL):
{json.dumps(diagnosis, ensure_ascii=False)}

RISK ASSESSMENT:
{json.dumps(risk_assessment, ensure_ascii=False)}

CARE RECOMMENDATIONS:
{json.dumps(treatment, ensure_ascii=False)}

Return ONLY valid JSON without Markdown formatting.

Required JSON format:
{{
    "simple_explanation": "Simple, empathetic summary of what the symptoms may indicate and what to do.",
    "severity_explanation": "Clear explanation of the risk assessment in simple terms.",
    "important_points": [
        "Key practical takeaway point 1"
    ],
    "when_to_seek_help": [
        "Important red flag symptom sign to watch out for"
    ]
}}
"""


    try:
        response = analyze_with_groq(prompt)
        explanation_result = clean_json_response(response)
    except Exception as e:
        print("Explanation Agent Error:", e)
        explanation_result = clean_json_response("")

    explanation_result.setdefault("simple_explanation", "The patient's symptoms should be evaluated by a healthcare professional.")
    explanation_result.setdefault("severity_explanation", "The seriousness of the condition depends on the patient's symptoms.")
    explanation_result.setdefault("important_points", [])
    explanation_result.setdefault("when_to_seek_help", [])

    # Post-processing sanitization for pandemic references
    for key in ["simple_explanation", "severity_explanation"]:
        text_val = str(explanation_result.get(key, ""))
        if "covid-19 pandemic" in text_val.lower() or "current pandemic" in text_val.lower():
            if "covid" not in str(symptoms).lower() and "covid" not in str(disease_history).lower():
                text_val = re.sub(r"(?i)due to the current covid-19 pandemic,?\s*", "", text_val)
                text_val = re.sub(r"(?i)in light of the ongoing pandemic,?\s*", "", text_val)
                explanation_result[key] = text_val.strip()

    return explanation_result