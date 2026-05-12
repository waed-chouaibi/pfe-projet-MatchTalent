"""
job_matcher.py — CV / Skills → Job Matching Engine
Extracts skills from raw text (CV or freeform) and ranks job posts by compatibility.
"""
import re
import math
from typing import List, Dict


# ── Sample job posts (replace/extend with your real DB) ────────────────────────
JOB_POSTS = [
    {
        "id": 1,
        "title": "Développeur Full-Stack JavaScript",
        "company": "TechTunisia",
        "location": "Tunis",
        "contract": "CDI",
        "skills": ["javascript", "react", "nodejs", "typescript", "git", "api", "html", "css"],
        "description": "Rejoignez notre équipe pour développer des applications web modernes avec React et Node.js.",
        "experience": "1-3 ans",
    },
    {
        "id": 2,
        "title": "Data Scientist / ML Engineer",
        "company": "AI Solutions",
        "location": "Sfax",
        "contract": "CDI",
        "skills": ["python", "machine learning", "deep learning", "tensorflow", "pytorch", "pandas", "sql", "nlp"],
        "description": "Développez des modèles ML pour des clients grands comptes.",
        "experience": "2-5 ans",
    },
    {
        "id": 3,
        "title": "Développeur Backend Python / FastAPI",
        "company": "StartupHub",
        "location": "Remote",
        "contract": "CDI",
        "skills": ["python", "fastapi", "postgresql", "docker", "rest api", "jwt", "git"],
        "description": "Backend robuste pour une plateforme SaaS B2B.",
        "experience": "1-3 ans",
    },
    {
        "id": 4,
        "title": "Ingénieur DevOps",
        "company": "CloudCorp",
        "location": "Tunis",
        "contract": "CDI",
        "skills": ["docker", "kubernetes", "ci/cd", "linux", "aws", "terraform", "git", "bash"],
        "description": "Automatisation et déploiement d'infrastructure cloud.",
        "experience": "3-5 ans",
    },
    {
        "id": 5,
        "title": "Développeur Mobile React Native",
        "company": "AppFactory",
        "location": "Sousse",
        "contract": "CDD",
        "skills": ["react native", "javascript", "typescript", "ios", "android", "redux", "git"],
        "description": "Applications mobiles cross-platform pour des clients internationaux.",
        "experience": "1-3 ans",
    },
    {
        "id": 6,
        "title": "UX/UI Designer",
        "company": "DesignStudio",
        "location": "Tunis",
        "contract": "Freelance",
        "skills": ["figma", "ui design", "ux", "prototypage", "design system", "css", "html"],
        "description": "Conception d'interfaces utilisateurs pour des produits digitaux.",
        "experience": "0-2 ans",
    },
    {
        "id": 7,
        "title": "Analyste Cybersécurité",
        "company": "SecureIT",
        "location": "Tunis",
        "contract": "CDI",
        "skills": ["cybersécurité", "pentest", "linux", "réseaux", "rgpd", "authentification", "jwt"],
        "description": "Protéger les systèmes d'information des entreprises.",
        "experience": "2-4 ans",
    },
    {
        "id": 8,
        "title": "Développeur NestJS / PostgreSQL",
        "company": "EnterpriseApp",
        "location": "Remote",
        "contract": "CDI",
        "skills": ["nestjs", "nodejs", "typescript", "postgresql", "docker", "jwt", "rest api"],
        "description": "API backend enterprise avec architecture modulaire NestJS.",
        "experience": "2-4 ans",
    },
    {
        "id": 9,
        "title": "Ingénieur NLP / IA",
        "company": "LangTech",
        "location": "Tunis",
        "contract": "CDI",
        "skills": ["nlp", "python", "transformers", "bert", "spacy", "machine learning", "deep learning"],
        "description": "Recherche et développement de modèles de traitement du langage naturel.",
        "experience": "1-3 ans",
    },
    {
        "id": 10,
        "title": "Chef de Projet IT / Scrum Master",
        "company": "ConsultTech",
        "location": "Tunis",
        "contract": "CDI",
        "skills": ["gestion de projet", "agile", "scrum", "jira", "communication", "uml", "figma"],
        "description": "Pilotage de projets de transformation digitale pour grands comptes.",
        "experience": "3-6 ans",
    },
    {
        "id": 11,
        "title": "Développeur React Frontend",
        "company": "WebAgency",
        "location": "Monastir",
        "contract": "CDD",
        "skills": ["react", "javascript", "css", "html", "typescript", "tailwind", "git"],
        "description": "Interfaces web modernes et responsive pour clients variés.",
        "experience": "0-2 ans",
    },
    {
        "id": 12,
        "title": "Administrateur Base de Données",
        "company": "DataServices",
        "location": "Tunis",
        "contract": "CDI",
        "skills": ["postgresql", "sql", "mongodb", "optimisation", "backup", "linux"],
        "description": "Administration et optimisation des bases de données production.",
        "experience": "2-5 ans",
    },
]


# ── Skill synonym map ───────────────────────────────────────────────────────────
SYNONYMS = {
    "js": "javascript",
    "ts": "typescript",
    "node": "nodejs",
    "node.js": "nodejs",
    "react.js": "react",
    "vue.js": "vue",
    "next.js": "nextjs",
    "nuxt.js": "nuxtjs",
    "fast api": "fastapi",
    "nest.js": "nestjs",
    "nest": "nestjs",
    "ml": "machine learning",
    "ai": "intelligence artificielle",
    "dl": "deep learning",
    "pg": "postgresql",
    "postgres": "postgresql",
    "mongo": "mongodb",
    "k8s": "kubernetes",
    "ci cd": "ci/cd",
    "devops": "devops",
    "ux ui": "ui design",
    "ux/ui": "ui design",
    "figma": "figma",
    "agile scrum": "scrum",
    "rest": "rest api",
    "restful": "rest api",
}


def normalize(text: str) -> str:
    text = text.lower().strip()
    for alias, canonical in SYNONYMS.items():
        text = re.sub(r'\b' + re.escape(alias) + r'\b', canonical, text)
    return text


def extract_skills_from_text(text: str) -> List[str]:
    """Extract candidate skills from free text (CV or typed skills)."""
    text_n = normalize(text)
    
    # All known skills across job posts
    all_skills = set()
    for job in JOB_POSTS:
        for s in job["skills"]:
            all_skills.add(s.lower())

    found = []
    for skill in all_skills:
        pattern = r'\b' + re.escape(skill) + r'\b'
        if re.search(pattern, text_n):
            found.append(skill)

    return list(set(found))


def jaccard_score(candidate_skills: List[str], job_skills: List[str]) -> float:
    a = set(s.lower() for s in candidate_skills)
    b = set(s.lower() for s in job_skills)
    if not a and not b:
        return 0.0
    intersection = len(a & b)
    union = len(a | b)
    return intersection / union if union > 0 else 0.0


def overlap_score(candidate_skills: List[str], job_skills: List[str]) -> float:
    """What % of required job skills does the candidate cover."""
    a = set(s.lower() for s in candidate_skills)
    b = set(s.lower() for s in job_skills)
    if not b:
        return 0.0
    return len(a & b) / len(b)


def match_jobs(candidate_skills: List[str], top_k: int = 5) -> List[Dict]:
    """Return top_k jobs ranked by compatibility score."""
    results = []
    for job in JOB_POSTS:
        j_score = jaccard_score(candidate_skills, job["skills"])
        o_score = overlap_score(candidate_skills, job["skills"])
        # Weighted blend: coverage matters more than pure Jaccard
        combined = 0.4 * j_score + 0.6 * o_score
        matched_skills = list(set(s.lower() for s in candidate_skills) & set(s.lower() for s in job["skills"]))
        results.append({
            **job,
            "score": round(combined * 100, 1),
            "matched_skills": matched_skills,
        })

    results.sort(key=lambda x: x["score"], reverse=True)
    # Only return jobs with at least some match
    filtered = [r for r in results if r["score"] > 0]
    return filtered[:top_k]