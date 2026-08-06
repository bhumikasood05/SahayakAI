from app.groq import analyze_with_groq
import json


def symptoms_agent(state):
    """
    Symptoms Analysis Agent

    Extracts symptom information
    before diagnosis.
    """


    symptoms = state.get(
        "symptoms",
        "Not provided"
    )

    disease_history = state.get(
        "disease_history",
        "Not provided"
    )

    pain_level = state.get(
        "pain_level",
        "Not provided"
    )

    duration = state.get(
        "duration",
        "Not provided"
    )


    prompt = f"""

You are SahayakAI Symptoms Analysis Agent.

Analyze only the patient's symptoms.

Symptoms:
{symptoms}


Disease History:
{disease_history}


Pain Level:
{pain_level}/10


Duration:
{duration}


Return ONLY valid JSON.

Format:

{{
 "main_symptoms":[
    "symptom 1",
    "symptom 2"
 ],

 "severity":
    "Mild / Moderate / Severe",

 "clinical_observations":[
    "observation 1",
    "observation 2"
 ],

 "duration_analysis":
    "short explanation"
}}


Rules:
- Do NOT provide diagnosis.
- Do NOT provide treatment.
- Do NOT suggest medicines.
- Only analyze symptoms.
"""


    response = analyze_with_groq(
        prompt
    )


    try:

        symptom_result = json.loads(response)

    except Exception:

        symptom_result = {

            "main_symptoms": [],

            "severity": "Unknown",

            "clinical_observations":[
                response
            ],

            "duration_analysis":""

        }


    state["symptom_analysis"] = symptom_result


    return state