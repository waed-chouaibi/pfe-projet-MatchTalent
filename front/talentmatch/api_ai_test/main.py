from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from google import genai
import uvicorn
import traceback

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = genai.Client(api_key="AIzaSyAXg7wXrkxwMZt80dmJFWXxhYxd1uXZvyo")

class RequestData(BaseModel):
    context_re: str
    exigences: str

def generate_cv(context_re: str, exigences: str) -> str:
    prompt = f"""
Generate a single self-contained HTML file (HTML + CSS only) for a premium A4 print-ready CV.
This must look like a high-end European executive CV - not a website template.

GLOBAL RULES
- No external libraries, no JavaScript, no frameworks
- Font: 'Garamond', 'Georgia', serif
- Base size: 10pt, line-height: 1.6
- A4 exact: 210mm x 297mm, @media print removes all margins
- -webkit-print-color-adjust: exact

LAYOUT
CSS Grid: two columns
- Left sidebar: 260px fixed width, background #0f1923 (deep navy)
- Right main: remaining width, background #ffffff

Fill in all sections using the candidate context below.
Output ONLY valid HTML - no markdown, no explanation, no backticks.

CANDIDATE CONTEXT:
{context_re}

REQUIREMENTS:
{exigences}
"""
    response = client.models.generate_content(
        model="gemma-4-31b-it",
        contents=prompt
    )
    return response.text

@app.post("/generate-cv")
async def generate(data: RequestData):
    try:
        result = generate_cv(data.context_re, data.exigences)
        return JSONResponse(content={"html": result})
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"error": str(e)})

@app.get("/")
def root():
    return {"status": "CV Generator API is running"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8005, reload=True)