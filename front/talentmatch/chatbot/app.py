from fastapi import FastAPI, Request, Form, File, UploadFile
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
import json

from database.db_manager import DBManager
from rag.embeddings import Embeddings
from rag.retrieval import Retrieval
from rag.pipeline import RAGPipeline
from job_matcher import extract_skills_from_text, match_jobs

app = FastAPI()

# ── CORS — allow your React dev server ────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
templates = Jinja2Templates(directory=os.path.join(BASE_DIR, "templates"))

# ── Init ──────────────────────────────────────────────────────────────────────
API_KEY = "AIzaSyBzlB21gpq3WZ1PNn0lApfSJhBEhWofEpc"
db_manager = DBManager(os.path.join(BASE_DIR, "database.json"))
db_manager.load()

embeddings = Embeddings()
retrieval = Retrieval(db_manager, embeddings)
pipeline = RAGPipeline(embeddings, retrieval, API_KEY)


# ── Pages ─────────────────────────────────────────────────────────────────────
@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})


# ── Chat endpoint (FAQ + matching via text) ───────────────────────────────────
@app.post("/chat")
async def chat(request: Request, user_question: str = Form(...)):
    result = pipeline.run(user_question)
    return JSONResponse(result)


# ── CV Upload endpoint ────────────────────────────────────────────────────────
@app.post("/match-cv")
async def match_cv(request: Request, cv_file: UploadFile = File(...)):
    """Accept a CV as plain text. Returns matched jobs."""
    content = await cv_file.read()
    try:
        cv_text = content.decode("utf-8", errors="ignore")
    except Exception:
        cv_text = ""

    result = pipeline.run(query="", cv_text=cv_text)
    return JSONResponse(result)


# ── Skills endpoint ───────────────────────────────────────────────────────────
@app.post("/match-skills")
async def match_skills(request: Request, skills: str = Form(...)):
    """Direct skills text → matched jobs."""
    result = pipeline.run(query=skills, cv_text="")
    return JSONResponse(result)


# ── Profile Score endpoint ────────────────────────────────────────────────────
@app.post("/profile-score")
async def profile_score(request: Request):
    """
    Accepts a JSON body with candidate profile data and returns:
      - overall_score (0-100)
      - section_scores  { completeness, skills_match, experience, education }
      - matched_jobs    top 5 matched job posts
      - skills_found    skills extracted from profile
      - tips            list of improvement suggestions
    
    Expected body:
    {
      "skills": ["python", "react", ...],
      "bio": "...",
      "title": "...",
      "firstName": "...",
      "lastName": "...",
      "location": "...",
      "phone": "...",
      "website": "...",
      "linkedin": "...",
      "github": "...",
      "avatar": "...",
      "experiences": [ { "titre": "...", "entreprise": "...", ... } ],
      "education": [ { "diplome": "...", "etablissement": "...", ... } ]
    }
    """
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"error": "Invalid JSON body"}, status_code=400)

    skills_list     = body.get("skills", [])
    bio             = body.get("bio", "")
    title           = body.get("title", "")
    first_name      = body.get("firstName", "")
    last_name       = body.get("lastName", "")
    location        = body.get("location", "")
    phone           = body.get("phone", "")
    website         = body.get("website", "")
    linkedin        = body.get("linkedin", "")
    github          = body.get("github", "")
    avatar          = body.get("avatar", "")
    experiences     = body.get("experiences", [])
    education_list  = body.get("education", [])

    # ── 1. Completeness score (0-100) ─────────────────────────────────────────
    completeness_fields = {
        "Name":        bool(first_name and last_name),
        "Title":       bool(title),
        "Bio":         len(bio) >= 50,
        "Skills":      len(skills_list) >= 3,
        "Experience":  len(experiences) >= 1,
        "Education":   len(education_list) >= 1,
        "Location":    bool(location),
        "Phone":       bool(phone),
        "Photo":       bool(avatar),
        "LinkedIn":    bool(linkedin),
        "GitHub":      bool(github),
        "Website":     bool(website),
    }
    completed_count   = sum(completeness_fields.values())
    completeness_score = round((completed_count / len(completeness_fields)) * 100)

    # ── 2. Skills quality score ───────────────────────────────────────────────
    # More skills = higher score, capped at 15 for max
    skill_count     = len(skills_list)
    skills_score    = min(round((skill_count / 15) * 100), 100)

    # ── 3. Experience score ───────────────────────────────────────────────────
    exp_count       = len(experiences)
    rich_exp        = sum(1 for e in experiences if e.get("description", "") and len(e.get("description", "")) > 30)
    if exp_count == 0:
        experience_score = 0
    elif exp_count == 1:
        experience_score = 40 + (20 if rich_exp else 0)
    elif exp_count == 2:
        experience_score = 65 + (15 if rich_exp >= 1 else 0)
    else:
        experience_score = min(80 + rich_exp * 5, 100)

    # ── 4. Education score ────────────────────────────────────────────────────
    edu_count       = len(education_list)
    edu_score       = min(edu_count * 40, 100)

    # ── 5. Overall score (weighted) ───────────────────────────────────────────
    overall_score = round(
        0.35 * completeness_score +
        0.30 * skills_score +
        0.25 * experience_score +
        0.10 * edu_score
    )

    # ── 6. Job matching ───────────────────────────────────────────────────────
    # Build a text blob from skills + title + bio so the matcher can extract
    text_blob    = " ".join(skills_list) + " " + title + " " + bio
    found_skills = extract_skills_from_text(text_blob)
    matched_jobs = match_jobs(found_skills, top_k=5)

    # ── 7. Improvement tips ───────────────────────────────────────────────────
    tips = []
    if not completeness_fields["Bio"]:
        tips.append("Write a bio of at least 50 characters to help recruiters know you.")
    if not completeness_fields["Title"]:
        tips.append("Add a professional title (e.g. 'Full-Stack Developer').")
    if not completeness_fields["Photo"]:
        tips.append("Upload a profile photo — profiles with photos get 3× more views.")
    if not completeness_fields["Skills"] or skill_count < 5:
        tips.append("Add at least 5 skills so our AI can match you to more jobs.")
    if not completeness_fields["Experience"]:
        tips.append("Add at least one work experience entry.")
    if not completeness_fields["LinkedIn"]:
        tips.append("Link your LinkedIn profile to increase credibility.")
    if not completeness_fields["GitHub"] and any(
        s in ["python", "javascript", "react", "nodejs", "java", "c++"] for s in [s.lower() for s in skills_list]
    ):
        tips.append("Tech candidates with a GitHub link get noticed faster — add yours!")
    if not completeness_fields["Education"]:
        tips.append("Add your education background.")
    if not tips:
        tips.append("Your profile looks great! Keep it up to date.")

    return JSONResponse({
        "overall_score": overall_score,
        "section_scores": {
            "completeness": completeness_score,
            "skills":       skills_score,
            "experience":   experience_score,
            "education":    edu_score,
        },
        "completeness_fields": completeness_fields,
        "skills_found":  found_skills,
        "matched_jobs":  matched_jobs,
        "tips":          tips,
    })


if __name__ == "__main__":
    print("Lancement du serveur sur http://127.0.0.1:8005")
    uvicorn.run("app:app", host="127.0.0.1", port=8005, reload=True)