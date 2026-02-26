from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import requests
import json

app = FastAPI()

# ------------------ CORS ------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------ CONFIG ------------------

API_URL = "http://localhost:11434/api/generate"  # Ollama

SYSTEM_PROMPT = """
You are an advanced NLU engine.

Your job:
1. Detect user intent.
2. Extract entities.
3. Provide confidence score between 0 and 1.
4. Generate final helpful response.

Always return STRICT JSON in this format:

{
  "intent": "string",
  "confidence": float,
  "entities": {},
  "response": "string"
}

Never return text outside JSON.
"""

class Message(BaseModel):
    message: str

# ------------------ ROUTE ------------------

@app.post("/chat")
def chat(msg: Message):

    payload = {
        "model": "llama3",
        "prompt": SYSTEM_PROMPT + "\nUser: " + msg.message,
        "stream": False
    }

    response = requests.post(API_URL, json=payload)
    data = response.json()

    try:
        content = data["response"]
        structured = json.loads(content)
        return structured
    except:
        return {
            "intent": "error",
            "confidence": 0.0,
            "entities": {},
            "response": "Model output parsing failed."
        }