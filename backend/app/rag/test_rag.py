from app.rag.rag import retrieve_medical_context

query = "Patient has diabetes, fever and cough."

context = retrieve_medical_context(query)

print("\nRetrieved Context:\n")
print(context)