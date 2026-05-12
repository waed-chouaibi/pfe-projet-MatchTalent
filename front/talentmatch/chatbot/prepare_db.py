import json
from database.db_manager import DBManager
from rag.embeddings import Embeddings

def load_raw_faq(path="faq_source.json"):
    # Adaptez ce code selon la structure exacte de votre fichier source
    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
        
        faq_chunks = []
        for item in data.get("faq", []):
            chunk = f"Q: {item['question']}\nA: {item['answer']}"
            faq_chunks.append(chunk)
        return faq_chunks
    except FileNotFoundError:
        print(f"Fichier source {path} introuvable.")
        return []

if __name__ == "__main__":
    print("--- DÉMARRAGE DE LA CRÉATION DE LA BASE DE DONNÉES ---")
    
    # 1. Lire les textes bruts
    docs = load_raw_faq("./faq_source.json") # Renommez votre ancien fichier ici
    
    if docs:
        # 2. Encoder les documents (Processus long, mais fait une seule fois)
        embedder = Embeddings()
        encoded_data = embedder.encode(docs)
        
        # 3. Sauvegarder dans la DB persistante
        db = DBManager("./database.json")
        db.save(encoded_data)
        
        print(f"Succès ! {len(encoded_data)} documents encodés et sauvegardés dans database.json.")