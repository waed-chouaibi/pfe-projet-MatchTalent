import ollama

class Embeddings:
    def __init__(self, model="nomic-embed-text:latest"):
        self.model = model

    def generate(self, text):
        """Génère un vecteur pour un texte donné (ex: la question utilisateur)."""
        response = ollama.embeddings(model=self.model, prompt=text)
        return response["embedding"]

    def encode(self, docs):
        """Encode une liste de textes et retourne un dictionnaire formaté pour la DB."""
        encoded_docs = {}
        for i, doc in enumerate(docs):
            if not doc.strip(): continue
            print(f"Encodage du document {i+1}/{len(docs)}...")
            encoded_docs[f"doc_{i}"] = {
                "text": doc,
                "embedding": self.generate(doc)
            }
        return encoded_docs