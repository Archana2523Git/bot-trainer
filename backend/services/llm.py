import requests

def query_llm(message):
    try:
        response = requests.post(
            "http://localhost:11434/api/generate",
            json={
                "model": "llama3",
                "prompt": message,
                "stream": False
            }
        )
        return response.json().get("response", "Sorry, I couldn't generate a response.")
    except:
        return "LLM service is not available."