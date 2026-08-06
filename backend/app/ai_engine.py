from app.agents.symptoms_agent import symptoms_agent
from app.agents.rag_agent import rag_agent
from app.agents.diagnosis_agent import diagnosis_agent
from app.agents.risk_agent import risk_agent
from app.agents.treatment_agent import treatment_agent
from app.agents.drug_agent import drug_agent
from app.agents.explanation_agent import explanation_agent
from app.agents.memory_agent import memory_agent


print("=" * 60)
print("Diagnosis Agent File :", diagnosis_agent.__code__.co_filename)
print("Diagnosis Arguments  :", diagnosis_agent.__code__.co_argcount)
print("=" * 60)


def analyze_health(survey):
    """
    Multi-Agent AI Health Analysis
    """

    try:

        # Step 1 - Symptoms Analysis
        symptoms_analysis = symptoms_agent(survey)

        # Step 2 - Retrieve Medical Context
        medical_context = rag_agent(survey)

        # Step 3 - Diagnosis
        diagnosis = diagnosis_agent(
            survey,
            medical_context
        )

        # Step 4 - Risk Assessment
        risk = risk_agent(diagnosis)

        # Step 5 - Treatment
        treatment = treatment_agent(diagnosis)

        # Step 6 - Drug Information
        drug = drug_agent(diagnosis)

        # Step 7 - Patient Explanation
        explanation = explanation_agent(diagnosis)

        # Step 8 - Memory Summary
        memory = memory_agent(
            diagnosis,
            risk,
            treatment
        )

        return {
            "symptoms_analysis": symptoms_analysis,
            "medical_context": medical_context,
            "diagnosis": diagnosis,
            "risk_assessment": risk,
            "treatment": treatment,
            "drug_information": drug,
            "patient_explanation": explanation,
            "memory": memory,
        }

    except Exception as e:

        print("=" * 60)
        print("AI ERROR")
        print(type(e).__name__)
        print(str(e))
        print("=" * 60)

        return {
            "error": str(e)
        }