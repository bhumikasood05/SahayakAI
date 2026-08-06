import os
from dotenv import load_dotenv

from langchain_groq import ChatGroq


load_dotenv()


GROQ_API_KEY = os.getenv(
    "GROQ_API_KEY"
)


llm = ChatGroq(
    model="llama-3.1-8b-instant",
    temperature=0,
    groq_api_key=GROQ_API_KEY,
    max_retries=5
)