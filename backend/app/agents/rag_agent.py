from app.rag.rag import retrieve_documents


def rag_agent(state):
    """
    SahayakAI RAG Agent

    Retrieves relevant medical knowledge and document citations
    based primarily on patient symptoms and medical history.
    """

    survey = state.get("survey", {})
    if not isinstance(survey, dict):
        survey = {}

    symptoms = survey.get("symptoms", state.get("symptoms", "Not provided"))
    disease_history = survey.get("disease_history", survey.get("medical_history", state.get("disease_history", "Not provided")))
    medications = survey.get("medications", state.get("medications", "Not provided"))
    allergies = survey.get("allergies", state.get("allergies", "Not provided"))
    pain_level = survey.get("pain_level", state.get("pain_level", "Not provided"))
    duration = survey.get("duration", state.get("duration", "Not provided"))

    query = f"""
Main Patient Complaint:
{symptoms}

Relevant Medical History:
{disease_history}

Patient Age Group:
Elderly

Clinical Context:
The patient is experiencing symptoms ({symptoms}).
Find medical information directly relevant to these symptoms and history.

Additional Context:
Medications: {medications}
Allergies: {allergies}
Pain Level: {pain_level}/10
Duration: {duration}
"""

    try:
        rag_output = retrieve_documents(query)
        if isinstance(rag_output, dict):
            context = rag_output.get("context", "")
            sources = rag_output.get("sources", [])
        else:
            context = str(rag_output)
            sources = []
    except Exception as e:
        print("RAG Retrieval Error:", e)
        context = "Medical knowledge retrieval failed."
        sources = []

    return {
        "context": context,
        "sources": sources
    }