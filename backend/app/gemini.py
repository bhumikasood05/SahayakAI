import os
from google import genai
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Get API Key
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY not found in .env file")

# Configure Gemini
client = genai.Client(api_key=api_key)

# Load Model
model_name = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")


def analyze_with_gemini(survey):
    """
    Analyze patient survey using Gemini AI.
    """

    prompt = f"""
You are an experienced healthcare assistant.

Analyze the following patient information.

Symptoms:
{survey.symptoms}

Disease History:
{survey.disease_history}

Current Medications:
{survey.medications}

Allergies:
{survey.allergies}

Pain Level:
{survey.pain_level}/10

Duration:
{survey.duration}

Provide the response in this exact format:

Risk Level:
Possible Conditions:
Recommendation:
"""

    response = client.models.generate_content(model=model_name, contents=prompt)

    return response.text