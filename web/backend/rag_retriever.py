import os
import faiss
import json
import numpy as np
from sentence_transformers import SentenceTransformer

# Define absolute base path for the DeployFlow-Guard project
# __file__ is in web/backend/rag_retriever.py, so we need to go up 3 levels
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

class RAGRetriever:
    def __init__(self, index_path=None, json_path=None, model_name="all-MiniLM-L6-v2"):
        self.index_path = index_path or os.path.join(BASE_DIR, "knowledge_base", "master_legal_index.faiss")
        self.json_path = json_path or os.path.join(BASE_DIR, "knowledge_base", "master_harvested_chunks.json")
        
        print(f"Loading SentenceTransformer model for RAG...")
        self.model = SentenceTransformer(model_name)
        
        # Load FAISS Index
        if os.path.exists(self.index_path):
            self.index = faiss.read_index(self.index_path)
            print(f"✅ Loaded FAISS Index: {self.index.ntotal} vectors")
        else:
            print(f"⚠️ FAISS Index not found at {self.index_path}")
            self.index = None
            
        # Load the raw content
        if os.path.exists(self.json_path):
            with open(self.json_path, 'r', encoding='utf-8') as f:
                self.documents = json.load(f)
            print(f"✅ Loaded {len(self.documents)} Legal Documents for RAG")
        else:
            self.documents = []

    def search_law(self, query: str, top_k: int = 3, distance_threshold: float = 1.5):
        if not self.index or not self.documents:
            return "No sovereign knowledge base found on server. Relying solely on base model weights."
            
        query_vector = self.model.encode([query])
        query_vector = np.array(query_vector).astype('float32')
        distances, indices = self.index.search(query_vector, top_k)
        
        results = []
        for i, idx in enumerate(indices[0]):
            if idx == -1: continue
            if distances[0][i] > distance_threshold: continue
            try:
                match = self.documents[idx]
                results.append(f"Source: {match.get('title', 'Unknown Statute')} ({match.get('source', 'Unknown')})\nExact Law Text:\n\"{match.get('content', '')}\"")
            except IndexError:
                pass
                
        if not results:
            return "No specific UK statutes found in the local database matching this exact query."
            
        return "\n\n---\n\n".join(results)

if __name__ == "__main__":
    retriever = RAGRetriever()
    print("\n--- TEST QUERY ---")
    query = "What is the penalty for not paying a train fare?"
    print(f"Query: {query}")
    print(retriever.search_law(query))
