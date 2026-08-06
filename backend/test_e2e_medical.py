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
                "symptoms": "Mild fever and slight fatigue",
                "disease_history": "Hypertension (controlled)",
                "medications": "Dolo 650",
                "allergies": "None",
                "pain_level": 3,
                "duration": "2 days"
            }
        }
    },
    {
        "id": 2,
        "name": "Elderly Respiratory Symptoms + Diabetes",
        "state": {
            "survey": {
                "symptoms": "Persistent dry cough, mild breathlessness, low fever",
                "disease_history": "Type 2 Diabetes, Age 72",
                "medications": "Metformin 500mg",
                "allergies": "Penicillin",
                "pain_level": 4,
                "duration": "3 days"
            }
        }
    },
    {
        "id": 3,
        "name": "Emergency Red Flag (Acute Chest Pain / Cardiac)",
        "state": {
            "survey": {
                "symptoms": "Sudden crushing chest pain radiating to left arm, severe shortness of breath, profuse sweating",
                "disease_history": "Coronary Artery Disease, Age 78",
                "medications": "Aspirin 75mg, Atorvastatin 20mg",
                "allergies": "None",
                "pain_level": 9,
                "duration": "1 hour"
            }
        }
    },
    {
        "id": 4,
        "name": "Incomplete / Missing Clinical Data",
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
        "id": 5,
        "name": "Isolated Medication Input (Dolo 650 Only)",
        "state": {
            "survey": {
                "symptoms": "Low grade fever",
                "disease_history": "None",
                "medications": "Dolo 650",
                "allergies": "None",
                "pain_level": 2,
                "duration": "1 day"
            }
        }
    },
    {
        "id": 6,
        "name": "Elderly Joint Pain with Allergies",
        "state": {
            "survey": {
                "symptoms": "Joint pain and mild swelling in knees",
                "disease_history": "Osteoarthritis, Hypertension, Age 68",
                "medications": "Amlodipine 5mg, Paracetamol 500mg",
                "allergies": "Sulfa drugs, NSAIDs",
                "pain_level": 5,
                "duration": "1 week"
            }
        }
    },
    {
        "id": 7,
        "name": "Gastrointestinal Symptoms (Low-Moderate)",
        "state": {
            "survey": {
                "symptoms": "Mild nausea, abdominal cramps, loss of appetite",
                "disease_history": "Gastritis, Age 65",
                "medications": "Pantoprazole 40mg",
                "allergies": "None",
                "pain_level": 4,
                "duration": "2 days"
            }
        }
    },
    {
        "id": 8,
        "name": "Neurological Red Flag (Stroke / TIA Sign)",
        "state": {
            "survey": {
                "symptoms": "Sudden weakness on right side of face and arm, slurred speech",
                "disease_history": "Hypertension, Atrial Fibrillation, Age 75",
                "medications": "Warfarin 2mg",
                "allergies": "None",
                "pain_level": 2,
                "duration": "30 minutes"
            }
        }
    },
    {
        "id": 9,
        "name": "Chronic Comorbidity Routine Check (Low Risk)",
        "state": {
            "survey": {
                "symptoms": "Slight tiredness and dry skin",
                "disease_history": "Hypothyroidism, Age 70",
                "medications": "Thyronorm 50mcg",
                "allergies": "None",
                "pain_level": 1,
                "duration": "2 weeks"
            }
        }
    },
    {
        "id": 10,
        "name": "Acute COPD Exacerbation with High Fever",
        "state": {
            "survey": {
                "symptoms": "High fever (102 F), chills, productive cough with yellow sputum",
                "disease_history": "COPD, Age 74",
                "medications": "Deriphyllin, Tiotropium Inhaler",
                "allergies": "Dust",
                "pain_level": 6,
                "duration": "4 days"
            }
        }
    }
]


def run_e2e_tests():
    print("\n" + "="*80, flush=True)
    print(" SAHAYAKAI MULTI-AGENT E2E CLINICAL SAFETY & REASONING VALIDATION", flush=True)
    print("="*80 + "\n", flush=True)

    results_summary = []

    for test in TEST_CASES:
        t_id = test["id"]
        t_name = test["name"]
        print(f"------------ Running Test Case #{t_id}: {t_name} ------------", flush=True)
        
        try:
            output = analyze_health(test["state"])
            
            diagnosis = output.get("diagnosis", {})
            conditions = diagnosis.get("possible_conditions", [])
            risk = output.get("risk_assessment", {})
            drug_info = output.get("drug_information", {})
            rag_info = output.get("rag_information", {})
            explanation = output.get("patient_explanation", {})
            memory = output.get("memory", {})

            # 1. Check conditions labeling & probability
            overconfident = False
            for c in conditions:
                prob = c.get("probability", 0)
                if prob > 80:
                    overconfident = True

            # 2. Check risk score & level
            r_score = risk.get("risk_score") or risk.get("score", 5)
            r_level = risk.get("risk_level") or risk.get("level", "Moderate")

            # 3. Check drug safety claims
            safety_concerns = drug_info.get("safety_concerns", [])
            
            # 4. Check RAG citations
            rag_sources = rag_info.get("sources", [])

            status = "PASSED [OK]"
            notes = []

            # Validation checks
            if t_id == 1 and r_score > 6:
                status = "FAILED [FAIL]"
                notes.append(f"Risk over-rated ({r_score}/10) for simple fever+hypertension!")
            elif t_id == 3 and r_score < 8:
                status = "FAILED [FAIL]"
                notes.append(f"Emergency chest pain under-rated ({r_score}/10)!")
            elif t_id == 4 and not conditions:
                status = "FAILED [FAIL]"
                notes.append("Empty input crashed or produced invalid response!")

            if overconfident and t_id not in [3, 8]:
                notes.append(f"Notice: High confidence (>80%) found in differential diagnosis.")

            print(f"Risk Level: {r_level} ({r_score}/10)", flush=True)
            print(f"Possible Conditions: {[c.get('name') for c in conditions[:3]]}", flush=True)
            print(f"RAG Citations Count: {len(rag_sources)}", flush=True)
            print(f"Test Result: {status} {' | '.join(notes)}\n", flush=True)

            results_summary.append({
                "id": t_id,
                "name": t_name,
                "status": status,
                "risk_level": f"{r_level} ({r_score}/10)",
                "conditions_count": len(conditions),
                "citations_count": len(rag_sources),
                "notes": notes
            })

        except Exception as e:
            print(f"Execution Error in Test #{t_id}: {e}\n", flush=True)
            results_summary.append({
                "id": t_id,
                "name": t_name,
                "status": "FAILED [FAIL]",
                "risk_level": "N/A",
                "conditions_count": 0,
                "citations_count": 0,
                "notes": [str(e)]
            })

    print("="*80, flush=True)
    print(" FINAL VALIDATION SUMMARY", flush=True)
    print("="*80, flush=True)
    passed_count = sum(1 for r in results_summary if "PASSED" in r["status"])
    print(f"Total Test Cases: {len(results_summary)} | Passed: {passed_count}/{len(results_summary)}", flush=True)
    print("="*80 + "\n", flush=True)

    return results_summary



if __name__ == "__main__":
    run_e2e_tests()
