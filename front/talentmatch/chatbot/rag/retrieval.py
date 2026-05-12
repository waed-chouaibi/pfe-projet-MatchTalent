import math

class Retrieval:
    def __init__(self, db_manager, embeddings):
        self.db_manager = db_manager
        self.embeddings = embeddings

    def _cosine_similarity(self, v1, v2):
        dot = sum(a * b for a, b in zip(v1, v2))
        norm1 = math.sqrt(sum(a * a for a in v1))
        norm2 = math.sqrt(sum(b * b for b in v2))
        if norm1 == 0 or norm2 == 0: return 0
        return dot / (norm1 * norm2)

    def search(self, query, top_k=5, min_score=0.40):
        # 1. On vectorise uniquement la question (rapide)
        query_embedding = self.embeddings.generate(query)
        
        # 2. On récupère les vecteurs pré-calculés
        data = self.db_manager.query()
        if not data:
            return []

        scored_chunks = []
        for key, item in data.items():
            chunk_text = item["text"]
            chunk_embedding = item["embedding"]
            score = self._cosine_similarity(query_embedding, chunk_embedding)
            scored_chunks.append((score, chunk_text))

        # 3. On classe les résultats
        return self.rank(scored_chunks, top_k=top_k, min_score=min_score)

    def rank(self, results, top_k=2, min_score=0.60):
        # Trie par score décroissant
        results.sort(reverse=True, key=lambda x: x[0])
        
        if not results or results[0][0] < min_score:
            return []
            
        return [chunk for score, chunk in results[:top_k]]