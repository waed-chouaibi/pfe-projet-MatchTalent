import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from google import genai
from job_matcher import extract_skills_from_text, match_jobs
import re


class RAGPipeline:
    def __init__(self, embeddings, retrieval, api_key):
        self.embeddings = embeddings
        self.retrieval = retrieval
        self.client = genai.Client(api_key=api_key)

    def _is_job_matching_request(self, query: str) -> bool:
        """Detect if the user wants job matching (CV upload / skills listing)."""
        triggers = [
            r'\bcv\b', r'\bresume\b', r'\bcompétences?\b', r'\bskills?\b',
            r'\boffres?\b', r'\bjobs?\b', r'\bpostes?\b', r'\bemploi\b',
            r'\bmatching\b', r'\bcompatib', r'\bje suis\b', r'\bje maîtrise\b',
            r'\bje connais\b', r'\bj\'ai (de l\')?expérience\b',
            r'\brecherche (un|une|des)\b', r'\btrouver (un|une)?\s*(poste|offre|emploi|job)\b',
            r'\banalyse (mon|le|ce)\b', r'\bmon profil\b',
        ]
        q = query.lower()
        return any(re.search(p, q) for p in triggers)

    def run(self, query: str, cv_text: str = "") -> dict:
        """
        Returns a dict with:
          - type: "faq" | "matching" | "both"
          - answer: str (FAQ answer if relevant)
          - jobs: list of matched jobs (if matching)
          - skills_found: list of extracted skills
        """
        combined_text = (cv_text + " " + query).strip()
        is_matching = self._is_job_matching_request(query) or bool(cv_text.strip())

        result = {"type": "faq", "answer": None, "jobs": [], "skills_found": []}

        # ── Job Matching path ─────────────────────────────────────────────────
        if is_matching and combined_text:
            skills = extract_skills_from_text(combined_text)
            jobs = match_jobs(skills, top_k=5)
            result["skills_found"] = skills
            result["jobs"] = jobs

            if jobs:
                result["type"] = "matching"
                return result
            else:
                result["answer"] = (
                    "Je n'ai pas pu identifier de compétences reconnues dans votre profil. "
                    "Essayez de lister vos compétences techniques (ex: Python, React, Docker…)."
                )
                result["type"] = "matching"
                return result

        # ── FAQ / RAG path ────────────────────────────────────────────────────
        rag_results = self.retrieval.search(query)

        if not rag_results:
            result["answer"] = "Désolé, je ne peux répondre qu'aux questions présentes dans la FAQ."
            return result

        context = "\n".join(rag_results)

        prompt = f"""
You are a highly reliable AI assistant operating in a Retrieval-Augmented Generation (RAG) system.

## ROLE
You must answer the user's question using ONLY the information provided in the context below.

## STRICT RULES
- Do NOT use any external knowledge.
- Do NOT guess or assume missing information.
- If the answer is not explicitly present in the context, respond exactly:
  "Je ne sais pas à partir des informations disponibles."
- Be concise, accurate, and factual.
- Respond in the same language as the question (French or English).

## CONTEXT
{context}

## USER QUESTION
{query}

## FINAL ANSWER
"""
        response = self.client.models.generate_content(
            model="gemma-3-4b-it",
            contents=prompt
        )
        result["answer"] = response.text
        return result