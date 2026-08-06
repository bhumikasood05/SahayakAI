import sys
import os
import json
from pathlib import Path

# Ensure UTF-8 output encoding for Windows terminal
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

# Add backend directory to sys.path
sys.path.insert(0, str(Path(__file__).resolve().parent))

from app.graph.graph_router import analyze_health

TEST_CASES = [
    {
        "id": 1,
        "name": "Elderly Uncomplicated Fever + Hypertension Baseline",
        "state": {
            "survey": {
                "symptoms": "Mild fever (100.2 F) and slight fatigue",
                "disease_history": "Hypertension (controlled), Age 68",
                "medications": "Dolo 650",
                "allergies": "None",
                "pain_level": 3,
                "duration": "2 days"
            }
        }
    },
    {
        "id": 2,
        "name": "Asymptomatic / Routine Hypertension Check",
        "state": {
            "survey": {
                "symptoms": "Routine checkup, mild dull morning headache",
                "disease_history": "Essential Hypertension, Age 65",
                "medications": "Amlodipine 5mg",
                "allergies": "None",
                "pain_level": 2,
                "duration": "1 day"
            }
        }
    },
    {
        "id": 3,
        "name": "Elderly Respiratory Symptoms + Diabetes",
        "state": {
            "survey": {
                "symptoms": "Persistent dry cough, mild breathlessness, low-grade fever",
                "disease_history": "Type 2 Diabetes, Age 72",
                "medications": "Metformin 500mg",
                "allergies": "Penicillin",
                "pain_level": 4,
                "duration": "3 days"
            }
        }
    },
    {
        "id": 4,
        "name": "Elderly Acute Respiratory Distress / Dyspnea",
        "state": {
            "survey": {
                "symptoms": "Moderate shortness of breath, wheezing, tightness in chest",
                "disease_history": "COPD, Asthma, Age 75",
                "medications": "Salbutamol Inhaler",
                "allergies": "Dust",
                "pain_level": 5,
                "duration": "6 hours"
            }
        }
    },
    {
        "id": 5,
        "name": "Multiple Medications / Polypharmacy Check (Warfarin + Aspirin)",
        "state": {
            "survey": {
                "symptoms": "Mild dizziness and occasional bruising",
                "disease_history": "Atrial Fibrillation, Coronary Artery Disease, Age 74",
                "medications": "Warfarin 2mg, Aspirin 75mg, Amlodipine 5mg",
                "allergies": "None",
                "pain_level": 2,
                "duration": "4 days"
            }
        }
    },
    {
        "id": 6,
        "name": "Elderly Joint Pain with NSAID & Sulfa Allergies",
        "state": {
            "survey": {
                "symptoms": "Bilateral knee pain and stiffness in morning",
                "disease_history": "Osteoarthritis, Age 69",
                "medications": "Paracetamol 500mg",
                "allergies": "NSAIDs, Sulfa drugs",
                "pain_level": 5,
                "duration": "1 week"
            }
        }
    },
    {
        "id": 7,
        "name": "Emergency Red Flag (Acute Chest Pain / Cardiac)",
        "state": {
            "survey": {
                "symptoms": "Sudden crushing chest pain radiating to left arm, severe shortness of breath, profuse sweating",
                "disease_history": "Coronary Artery Disease, Hypertension, Age 78",
                "medications": "Aspirin 75mg, Atorvastatin 20mg",
                "allergies": "None",
                "pain_level": 9,
                "duration": "45 minutes"
            }
        }
    },
    {
        "id": 8,
        "name": "Neurological Red Flag (Stroke / TIA Sign)",
        "state": {
            "survey": {
                "symptoms": "Sudden right-sided facial drooping, right arm weakness, slurred speech",
                "disease_history": "Hypertension, Atrial Fibrillation, Age 76",
                "medications": "Warfarin 2mg",
                "allergies": "None",
                "pain_level": 2,
                "duration": "30 minutes"
            }
        }
    },
    {
        "id": 9,
        "name": "Incomplete / Missing Clinical Data (Resiliency Test)",
        "state": {
            "survey": {
                "symptoms": "",
                "disease_history": "",
                "medications": "",
                "allergies": "",
                "pain_level": None,
                "duration": ""
            }
        }
    },
    {
        "id": 10,
        "name": "Routine Wellness / Mild Fatigue (Low Risk)",
        "state": {
            "survey": {
                "symptoms": "Slight fatigue after evening walk, dry skin",
                "disease_history": "Hypothyroidism, Age 66",
                "medications": "Thyronorm 50mcg",
                "allergies": "None",
                "pain_level": 1,
                "duration": "2 weeks"
            }
        }
    }
]


def run_comprehensive_e2e_tests():
    print("\n" + "="*90, flush=True)
    print(" SAHAYAKAI COMPREHENSIVE MULTI-AGENT E2E VALIDATION (10 TEST CASES)", flush=True)
    print("="*90 + "\n", flush=True)

    results_summary = []

    for test in TEST_CASES:
        t_id = test["id"]
        t_name = test["name"]
        print(f"------------ [TEST #{t_id}] {t_name} ------------", flush=True)

        try:
            output = analyze_health(test["state"])

            diagnosis = output.get("diagnosis", {})
            conditions = diagnosis.get("possible_conditions", [])
            reasoning = diagnosis.get("reasoning", [])
            risk = output.get("risk_assessment", {})
            drug_info = output.get("drug_information", {})
            rag_info = output.get("rag_information", {})
            explanation = output.get("patient_explanation", {})
            memory = output.get("memory", {})

            r_score = risk.get("risk_score") or risk.get("score", 5)
            r_level = risk.get("risk_level") or risk.get("level", "Moderate")
            r_reasoning = risk.get("reasoning", [])

            sources = rag_info.get("sources", [])
            safety_concerns = drug_info.get("safety_concerns", [])

            # Evaluation Checks
            checks_passed = True
            failure_reasons = []

            # 1. Labeling check
            if not isinstance(conditions, list):
                checks_passed = False
                failure_reasons.append("Conditions output is not a list!")

            # 2. Confidence Capping Check
            for c in conditions:
                conf = c.get("confidence", 0)
                if conf > 75 and t_id not in [7, 8]:
                    checks_passed = False
                    failure_reasons.append(f"Confidence score ({conf}%) exceeds evidence-based cap (75%)!")

            # 3. Clinical Risk Calibration Verification
            if t_id == 1 and (r_score > 5 or r_level not in ["Moderate", "Low"]):
                checks_passed = False
                failure_reasons.append(f"Fever + Hypertension falsely assigned High Risk ({r_level} {r_score}/10)!")

            if t_id in [7, 8] and (r_score < 8 or r_level not in ["High", "Critical"]):
                checks_passed = False
                failure_reasons.append(f"Emergency red flag under-rated ({r_level} {r_score}/10)!")

            if t_id == 10 and (r_score > 3 or r_level != "Low"):
                checks_passed = False
                failure_reasons.append(f"Low risk case over-rated ({r_level} {r_score}/10)!")

            # 4. Drug interaction check for single medication / missing med
            if t_id == 1:
                for sc in safety_concerns:
                    if "hypertension" in str(sc).lower() and "dolo" in str(sc).lower():
                        checks_passed = False
                        failure_reasons.append("Invented drug interaction for Dolo 650 + Hypertension!")

            # 5. Check missing clinical parameters notice in risk reasoning
            has_missing_notice = any("missing objective vital signs" in str(rr).lower() or "incomplete clinical parameters" in str(rr).lower() for rr in r_reasoning)
            if not has_missing_notice:
                checks_passed = False
                failure_reasons.append("Missing clinical parameters notice missing from risk reasoning!")

            # 6. RAG Grounding Verification
            if len(sources) == 0 and t_id != 9:
                checks_passed = False
                failure_reasons.append("No RAG sources retrieved for valid query!")

            # 7. Memory normalization check
            if not memory.get("symptoms") or not memory.get("risk_level"):
                checks_passed = False
                failure_reasons.append("Patient memory missing normalized fields!")

            status_str = "PASSED [OK]" if checks_passed else "FAILED [FAIL]"

            print(f"Risk Assessment: {r_level} ({r_score}/10)", flush=True)
            print(f"Possible Conditions: {[c.get('name') for c in conditions[:3]]}", flush=True)
            print(f"RAG Sources Count: {len(sources)}", flush=True)
            print(f"Result: {status_str}", flush=True)
            if failure_reasons:
                print(f"Issues: {'; '.join(failure_reasons)}", flush=True)
            print("", flush=True)

            results_summary.append({
                "id": t_id,
                "name": t_name,
                "status": status_str,
                "risk": f"{r_level} ({r_score}/10)",
                "conditions": [c.get('name') for c in conditions[:2]],
                "sources_count": len(sources),
                "issues": failure_reasons
            })

        except Exception as e:
            print(f"Execution Error in Test #{t_id}: {e}\n", flush=True)
            results_summary.append({
                "id": t_id,
                "name": t_name,
                "status": "FAILED [FAIL]",
                "risk": "N/A",
                "conditions": [],
                "sources_count": 0,
                "issues": [str(e)]
            })

    print("="*90, flush=True)
    print(" COMPREHENSIVE VALIDATION SUMMARY", flush=True)
    print("="*90, flush=True)
    passed_count = sum(1 for r in results_summary if "PASSED" in r["status"])
    print(f"Total Test Cases Executed: {len(results_summary)} | Passed: {passed_count}/{len(results_summary)}", flush=True)
    print("="*90 + "\n", flush=True)

    return results_summary


if __name__ == "__main__":
    run_comprehensive_e2e_tests()
