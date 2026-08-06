import json
import re


def clean_json(response):

    try:

        # Remove markdown code blocks
        response = response.replace("```json", "")
        response = response.replace("```", "")

        # Extract JSON object
        match = re.search(
            r"\{.*\}",
            response,
            re.DOTALL
        )

        if match:

            json_text = match.group()

            return json.loads(json_text)


    except Exception as e:

        print("JSON Cleaning Error:", e)


    return {
        "raw_response": response
    }