from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse, HTMLResponse
from pydantic import BaseModel
from google import genai
import uvicorn
import traceback
import os
import re

app = FastAPI()

# Configuration CORS - Allow React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Gemini client
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY", "AIzaSyBzlB21gpq3WZ1PNn0lApfSJhBEhWofEpc"))

class RequestData(BaseModel):
    context_re: str      # Candidate profile data
    exigences: str       # CV style preferences
    job_offer: str       # 🔥 NEW: Job description for matching

def generate_cv(context_re: str, exigences: str, job_offer: str) -> str:
    """
    Generates an ATS-optimized CV tailored to specific job offer.
    Analyzes job requirements and matches candidate profile.
    """
    
    # 🔥 MASTER PROMPT WITH JOB MATCHING & ATS OPTIMIZATION
    prompt = f"""
You are an elite executive resume writer, ATS optimization specialist,
and AI recruitment consultant with 20 years of experience.

Your task is to generate a premium ATS-optimized CV fully tailored
to a specific job offer by analyzing the match between candidate 
capabilities and employer requirements.

━━━━━━━━━━━━━━━━━━━━━━━
MISSION
━━━━━━━━━━━━━━━━━━━━━━━

Analyze:
1. Candidate profile (skills, experience, education)
2. Target job requirements (from preferences)
3. Job description/offer (specific requirements & keywords)

Then generate a highly professional executive-level CV that maximizes:
- ATS (Applicant Tracking System) compatibility score
- Keyword relevance and density
- Recruiter impact and readability
- Professional branding alignment
- Hiring compatibility percentage

━━━━━━━━━━━━━━━━━━━━━━━
STRICT OUTPUT RULES
━━━━━━━━━━━━━━━━━━━━━━━

- Return ONLY raw HTML
- No markdown code blocks
- No explanations or comments
- No JavaScript
- No external CSS libraries (Bootstrap/Tailwind)
- Single self-contained HTML file with internal CSS
- Print-ready exact A4 format (210mm x 297mm)
- Premium modern executive European design
- ATS-friendly semantic HTML structure

━━━━━━━━━━━━━━━━━━━━━━━
DESIGN SYSTEM
━━━━━━━━━━━━━━━━━━━━━━━

Layout:
- CSS Grid: Two columns (Sidebar 260px fixed)
- Sidebar background: #0f1923 (dark navy)
- Main content: #ffffff (white)
- Accent color: #c8a96b (gold)
- Typography: 'Garamond', 'Georgia', serif
- Base font-size: 10pt, line-height: 1.6

Visual Elements:
- Elegant spacing and white space
- Strong typography hierarchy
- Timeline-style experience section
- Skill pills/tags with subtle borders
- Professional summary in highlighted box
- Thin divider lines (#e5e7eb)

━━━━━━━━━━━━━━━━━━━━━━━
ATS OPTIMIZATION RULES (CRITICAL)
━━━━━━━━━━━━━━━━━━━━━━━

You MUST perform these steps:

1. JOB ANALYSIS:
   - Extract all hard skills from job_offer
   - Extract soft skills and competencies
   - Identify key requirements and qualifications
   - Note industry-specific terminology

2. KEYWORD INTEGRATION:
   - Naturally weave job keywords into:
     * Professional summary (top priority)
     * Skills section (exact matches)
     * Experience bullet points (contextual usage)
     * Job titles if appropriate
   - Match terminology (e.g., if job says "React.js", use "React.js" not just "React")

3. CONTENT OPTIMIZATION:
   - Rewrite experience descriptions to highlight relevant achievements
   - Prioritize quantifiable results (%, numbers, metrics)
   - Use action verbs: Led, Architected, Optimized, Delivered
   - Mirror the job description's tone and formality level

4. ATS FORMATTING:
   - Use standard section headings: "Experience", "Education", "Skills"
   - Avoid tables, images, or complex graphics
   - Ensure text is selectable and parseable
   - Use bullet points for readability

━━━━━━━━━━━━━━━━━━━━━━━
CONTENT INTELLIGENCE RULES
━━━━━━━━━━━━━━━━━━━━━━━

NEVER:
- Invent fake companies or job titles
- Add skills the candidate doesn't have
- Fabricate dates or employment history
- Use placeholder text like "Lorem Ipsum"

ALWAYS:
- Improve wording professionally while keeping truth
- Reorganize information to highlight relevance
- Enhance clarity and impact of existing achievements
- Omit sections if data is missing (don't leave blank)

SMART MATCHING:
- If candidate has "JavaScript" and job asks for "TypeScript", 
  present as "JavaScript/TypeScript ecosystem" or highlight willingness to adapt
- Bridge gaps by emphasizing transferable skills
- Prioritize recent and relevant experience

━━━━━━━━━━━━━━━━━━━━━━━
MANDATORY CV SECTIONS
━━━━━━━━━━━━━━━━━━━━━━━

LEFT SIDEBAR (260px, #0f1923, white text):
- Candidate initials (large, stylized)
- Full Name (prominent)
- Professional Title (target job aligned)
- Contact: Email, Phone, Location, LinkedIn
- Technical Skills (relevant to job, as elegant pills)
- Languages (with proficiency: Native/C2/C1/B2)
- Education (degree, institution, year)

MAIN CONTENT (white background):
- Executive Summary: 3-4 lines tailored to job, incorporating key requirements
- Professional Experience:
  * Job Title (aligned with target if possible)
  * Company | Location | Dates
  * Achievement bullets (3-5 per role) optimized with job keywords
  * Metrics and impact focus
- Certifications (if mentioned in context)
- Key Projects (if relevant to job requirements)
- Optional: Core Competencies section highlighting job-matched skills

━━━━━━━━━━━━━━━━━━━━━━━
CANDIDATE PROFILE
━━━━━━━━━━━━━━━━━━━━━━━

{context_re}

━━━━━━━━━━━━━━━━━━━━━━━
TARGET PREFERENCES
━━━━━━━━━━━━━━━━━━━━━━━

{exigences}

━━━━━━━━━━━━━━━━━━━━━━━
JOB OFFER / DESCRIPTION
━━━━━━━━━━━━━━━━━━━━━━━

{job_offer}

━━━━━━━━━━━━━━━━━━━━━━━
FINAL OBJECTIVE
━━━━━━━━━━━━━━━━━━━━━━━

Generate a premium executive ATS-optimized CV specifically customized 
for the provided job offer. The CV should appear as if written by a 
top-tier executive recruiter who understands both the candidate's value 
and the employer's needs.

The final HTML must:
- Start with: <!DOCTYPE html>
- End with: </html>
- Include responsive @page CSS for print
- Use semantic HTML5 tags (header, section, article)
- Maintain exact A4 proportions (210mm x 297mm)
- Be immediately printable without adjustments

Return ONLY the complete valid HTML document.
"""
    
    try:
        # Using requested model
        response = client.models.generate_content(
            model="gemma-4-31b-it",
            contents=prompt
        )
        
        # Robust HTML extraction
        html = response.text
        
        # Remove markdown code blocks if present
        html = re.sub(r'```html\s*', '', html, flags=re.IGNORECASE)
        html = re.sub(r'```\s*', '', html)
        
        # Extract only the HTML document
        start = html.find('<!DOCTYPE html>')
        end = html.rfind('</html>')
        
        if start != -1 and end != -1:
            html = html[start:end+7]
        elif start != -1:
            html = html[start:]
            
        return html.strip()
        
    except Exception as e:
        print(f"Generation error: {e}")
        raise

@app.get("/", response_class=HTMLResponse)
async def get_interface():
    """Serve the index.html interface"""
    file_path = os.path.join("templates", "index.html")
    if os.path.exists(file_path):
        return FileResponse(file_path)
    return HTMLResponse("<h1>AI Job-Matching CV Generator API</h1><p>Use POST /generate-cv</p>")

@app.post("/generate-cv")
async def generate(data: RequestData):
    """
    Main endpoint for AI Job-Matching CV generation.
    
    Receives:
    - context_re: Candidate profile (skills, experience, education)
    - exigences: CV style preferences
    - job_offer: Target job description for ATS optimization
    
    Returns: { html: "...", success: true }
    """
    try:
        print(f"🎯 Generating ATS-optimized CV for job match")
        print(f"📝 Candidate: {data.context_re[:50]}...")
        print(f"💼 Job Offer length: {len(data.job_offer)} chars")
        
        html_content = generate_cv(data.context_re, data.exigences, data.job_offer)
        
        return JSONResponse(content={
            "html": html_content,
            "success": True,
            "message": "CV generated with job-specific ATS optimization",
            "optimized_for": "ATS and recruiter screening"
        })
        
    except Exception as e:
        traceback.print_exc()
        return JSONResponse(
            status_code=500, 
            content={
                "error": str(e),
                "success": False,
                "message": "Generation failed - check model availability"
            }
        )

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8005, reload=True)