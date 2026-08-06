from app.groq import analyze_with_groq
import json
import re


def clean_json_response(response):
    """
    Clean and safely parse AI JSON response.
    """

    if not response:
        return {
            "medications": [],
            "safety_concerns": [
                "Medication information is not available or could not be generated. Please consult a healthcare professional."
            ],
            "allergy_precautions": [
                "Verify all known allergies with a healthcare professional."
            ],
            "doctor_questions": [
                "What are the risks and benefits of the patient's current medications?"
            ]
        }

    response = str(response).strip()

    # Remove markdown JSON code blocks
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
        print("Drug JSON parsing error:", e)

    return {
        "medications": [],
        "safety_concerns": [
            "Medication information could not be safely parsed. Please consult a healthcare professional."
        ],
        "allergy_precautions": [
            "Verify all known allergies with a healthcare professional."
        ],
        "doctor_questions": [
            "What are the risks and benefits of the patient's current medications?"
        ]
    }


def drug_agent(state):
    """
    SahayakAI Drug Information Agent.

    Provides general educational medication safety information.
    Does not prescribe medicines, alter dosages, or fabricate drug interactions.
    """

    survey = state.get("survey", {})
    if hasattr(survey, "model_dump"):
        survey = survey.model_dump()

    if not isinstance(survey, dict):
        survey = {}

    medications = (
        survey.get("medications")
        or state.get("medications")
        or "Not provided"
    )
    if isinstance(medications, str):
        medications = medications.strip()
    if not medications or medications.lower() in ["none", "null", "undefined"]:
        medications = "Not provided"

    allergies = (
        survey.get("allergies")
        or state.get("allergies")
        or "Not provided"
    )
    if isinstance(allergies, str):
        allergies = allergies.strip()
    if not allergies or allergies.lower() in ["none", "null", "undefined"]:
        allergies = "Not provided"

    disease_history = (
        survey.get("disease_history")
        or survey.get("medical_history")
        or state.get("disease_history")
        or state.get("medical_history")
        or "Not provided"
    )

    symptoms = (
        survey.get("symptoms")
        or state.get("symptoms")
        or "Not provided"
    )

    medical_context = state.get("medical_context", "")

    # Handle missing medications safely
    if medications == "Not provided":
        return {
            "medications": [],
            "safety_concerns": [
                "A complete drug-drug interaction assessment requires a full list of current prescription and over-the-counter medications."
            ],
            "allergy_precautions": [
                f"Verify known allergies ({allergies}) with a physician or pharmacist before taking any new medication."
            ],
            "doctor_questions": [
                "Should I maintain a complete record of all current prescription and OTC medications for clinical review?"
            ]
        }

    prompt = f"""
You are SahayakAI Clinical Drug Information Specialist for an elderly healthcare platform.

Your task is to provide ACCURATE, EVIDENCE-BASED educational medication information.

STRICT DRUG INFORMATION & SAFETY RULES:
1. DO NOT claim medication interactions unless the ACTUAL medication list explicitly names interacting drugs (e.g. Warfarin + Aspirin) AND the interaction is established in clinical pharmacology.
2. DO NOT invent hypothetical drug interactions for unspecified medications (e.g. if patient takes Dolo 650/Paracetamol alone or with Hypertension history, DO NOT invent interactions with unnamed blood pressure drugs).
3. DO NOT claim or suggest that Dolo 650 / Paracetamol is a cause of fever (Paracetamol is an antipyretic used to reduce fever).
4. If only one medication is listed (e.g. Dolo 650), explicitly note: "No direct interactions detected among listed medications. A full interaction check requires a complete list of all current drugs."
5. Verify listed medications against known allergies ({allergies}).

PATIENT CLINICAL PROFILE:
- Primary Symptoms: {symptoms}
- Current Medications: {medications}
- Known Allergies: {allergies}
- Disease History: {disease_history}

RELEVANT MEDICAL KNOWLEDGE (RAG):
{medical_context}

Return ONLY valid JSON without Markdown formatting.

Required JSON format:
{{
    "medications": [
        {{
            "name": "Exact Medicine Name",
            "purpose": "Accurate clinical purpose of the medicine (e.g. Paracetamol: fever and pain relief)",
            "common_side_effects": [
                "Established common side effect 1"
            ]
        }}
    ],
    "safety_concerns": [
        "Clinically sound safety guidance."
    ],
    "allergy_precautions": [
        "Specific allergy precaution based on patient profile."
    ],
    "doctor_questions": [
        "Relevant question for treating physician."
    ]
}}
"""

    try:
        response = analyze_with_groq(prompt)
        drug_result = clean_json_response(response)
    except Exception as e:
        print("Drug Agent Error:", e)
        drug_result = clean_json_response("")

    drug_result.setdefault("medications", [])
    drug_result.setdefault("safety_concerns", [])
    drug_result.setdefault("allergy_precautions", [])
    drug_result.setdefault("doctor_questions", [])

    # Post-processing verification
    med_list_str = str(medications).lower()
    med_items = [m.strip() for m in med_list_str.split(",") if m.strip()]
    has_only_paracetamol = all(any(k in m for k in ["dolo", "paracetamol", "acetaminophen", "none", "not provided"]) for m in med_items) or len(med_items) <= 1

    # If single drug or only paracetamol listed
    if has_only_paracetamol:
        # Check safety concerns for hallucinated interaction claims
        filtered_concerns = []
        for s in drug_result["safety_concerns"]:
            s_lower = str(s).lower()
            if any(k in s_lower for k in ["interaction", "interacts", "hypertension", "blood pressure", "antihypertensive", "cause of fever", "side effect 55%"]):
                continue
            filtered_concerns.append(s)
        
        single_drug_notice = "No direct interactions detected among listed medications. A complete interaction assessment requires a full list of all current prescription and over-the-counter drugs."
        if not any("complete interaction assessment" in str(sc).lower() for sc in filtered_concerns):
            filtered_concerns.insert(0, single_drug_notice)
        drug_result["safety_concerns"] = filtered_concerns

    # Clean medication details for Dolo 650 / Paracetamol
    for med in drug_result.get("medications", []):
        if isinstance(med, dict):
            m_name = str(med.get("name", "")).lower()
            if any(k in m_name for k in ["dolo", "paracetamol", "acetaminophen"]):
                med["purpose"] = "Fever reduction (antipyretic) and pain relief (analgesic)"
                # Clean side effects if fever was listed as side effect
                side_fx = med.get("common_side_effects", [])
                if isinstance(side_fx, list):
                    med["common_side_effects"] = [fx for fx in side_fx if "fever" not in str(fx).lower()]

    return drug_result