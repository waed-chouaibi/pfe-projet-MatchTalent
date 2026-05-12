from fastapi import FastAPI
from pydantic import BaseModel
from google import genai
import uvicorn


app = FastAPI()

client = genai.Client(api_key="AIzaSyAXg7wXrkxwMZt80dmJFWXxhYxd1uXZvyo")


# -------------------------
# INPUT MODEL
# -------------------------
class RequestData(BaseModel):
    context_re: str
    exigences: str


# -------------------------
# YOUR ORIGINAL CODE (UNCHANGED)
# -------------------------
def generate_cv(context_re, exigences):

    prompt = f"""
            Generate a single self-contained HTML file (HTML + CSS only) for a premium A4 print-ready CV. This must look like a high-end European executive CV — not a website template.

            GLOBAL RULES
            - No external libraries, no JavaScript, no frameworks
            - Font: 'Garamond', 'Georgia', serif — gives editorial prestige
            - Base size: 10pt, line-height: 1.6
            - A4 exact: 210mm * 297mm, @media print removes all margins
            - -webkit-print-color-adjust: exact (preserve dark sidebar in print)

            LAYOUT
            CSS Grid: two columns
            - Left sidebar: 260px fixed width, background #0f1923 (deep navy)
            - Right main: remaining width, background #ffffff

            LEFT SIDEBAR — dark navy #0f1923
            padding: 32px 22px

            FILL IN:
            Name: [YOUR FULL NAME]
            Title: [YOUR JOB TITLE]
            Email: [your@email.com]
            Phone: [+000 00 00 00 00]
            Location: [City, Country]
            LinkedIn: [linkedin.com/in/yourname]
            GitHub: [github.com/yourname]

            Profile summary: [...]

            Skills: [...]
            Languages: [...]
            Experience: [...]
            Education: [...]
            Tags: [...]

            OUTPUT ONLY HTML
                    +{context_re}
                    +{exigences}
        """

    response = client.models.generate_content(
        model="gemma-4-31b-it",
        contents=prompt
    )

    print(response.text)
    return response.text


# -------------------------
# FASTAPI ENDPOINT
# -------------------------
@app.post("/generate-cv")
def generate(data: RequestData):

    result = generate_cv(data.context_re, data.exigences)

    return {"html": result}



if __name__ == "__main__":
    uvicorn.run("test:app", host="127.0.0.1", port=8005, reload=True)