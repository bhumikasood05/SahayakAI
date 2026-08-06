import os
import time
from groq import Groq
from dotenv import load_dotenv

# LangSmith
from langsmith import traceable

load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)


@traceable(name="Groq LLM")
def analyze_with_groq(prompt: str):
    models_to_try = ["llama-3.1-8b-instant", "llama-3.3-70b-versatile"]
    
    for model_name in models_to_try:
        for attempt in range(3):
            try:
                response = client.chat.completions.create(
                    model=model_name,
                    messages=[
                        {
                            "role": "user",
                            "content": prompt
                        }
                    ],
                    temperature=0.2,
                )
                return response.choices[0].message.content
            except Exception as e:
                err_str = str(e).lower()
                if ("rate limit" in err_str or "429" in err_str) and attempt < 2:
                    time.sleep(3 * (attempt + 1))
                else:
                    break
    return ""