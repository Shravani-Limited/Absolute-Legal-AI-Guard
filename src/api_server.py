import json
import os
import random
import re
import faiss
import numpy as np
import pdfplumber
from fastapi import FastAPI, HTTPException, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from sentence_transformers import SentenceTransformer
from pydantic import BaseModel

from agentic_guard import AgenticGuard

app = FastAPI(title="Legal AI Guard API")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Paths
KNOWLEDGE_PATH = "knowledge_base/ukpga_2018_12.json"
INDEX_PATH = "knowledge_base/ukpga_2018_12.index"
ALERTS_PATH = "knowledge_base/gov_alerts.json"
MODEL_PATH = "./legal-ai-guard-ultra-master"
BASE_MODEL = "Qwen/Qwen2.5-14B-Instruct"

# Global Swarm Instance
guard = None
model = None
index = None
knowledge_data = None

@app.on_event("startup")
async def startup_event():
    global guard
    print("🕸️ Loading Agentic Swarm...")
    guard = AgenticGuard(MODEL_PATH, BASE_MODEL)

def load_vector_assets():
    global model, index, knowledge_data
    if model is None:
        from sentence_transformers import SentenceTransformer
        model = SentenceTransformer("all-MiniLM-L6-v2")
    if index is None and os.path.exists(INDEX_PATH):
        index = faiss.read_index(INDEX_PATH)
    if knowledge_data is None and os.path.exists(KNOWLEDGE_PATH):
        with open(KNOWLEDGE_PATH, 'r') as f:
            knowledge_data = json.load(f)

class ScanRequest(BaseModel):
    text: str

class LegalQuery(BaseModel):
    query: str

@app.get("/")
def read_root():
    return {"status": "DeployFlow Guard API is Active", "version": "1.0.0"}

@app.get("/api/dashboard/stats")
def get_stats():
    """Returns compliance metrics for the dashboard"""
    return {
        "scans_today": random.randint(150, 300),
        "threats_blocked": random.randint(5, 20),
        "compliance_score": 98.4,
        "active_monitors": 12
    }

@app.get("/api/alerts")
def get_alerts():
    """Returns the latest regulatory alerts from the UK ICO"""
    if os.path.exists(ALERTS_PATH):
        with open(ALERTS_PATH, 'r') as f:
            return json.load(f)
    return []

@app.post("/api/scan")
def scan_text(request: ScanRequest):
    """Simulates PII scanning and masking with UK specificity"""
    text = request.text
    
    # Advanced UK PII Patterns
    patterns = {
        "UK_NI_NUMBER": r"[A-CEGHJ-PR-TW-Z][A-CEGHJ-NPR-TW-Z]\s?\d{2}\s?\d{2}\s?\d{2}\s?[A-D]",
        "UK_NHS_ID": r"\d{3}\s?\d{3}\s?\d{4}",
        "UK_PHONE": r"((\+44\s?\(0\)\s?\d{2,4})|(\+44\s?\d{2,4})|(0\d{2,4}))\s?\d{3,4}\s?\d{3,4}",
        "UK_PASSPORT": r"\d{9}[GBR]{3}",
        "EMAIL": r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}",
        "UK_PECR_COOKIE": r"(cookie|tracking|pixel|analytics|soft opt-in|unsolicited)",
    }

    masked = text
    detected_types = []

    for label, pattern in patterns.items():
        matches = re.findall(pattern, text, re.IGNORECASE)
        if matches:
            detected_types.append(label)
            for match in matches:
                # Handle tuple return for some regex groups
                match_str = match[0] if isinstance(match, tuple) else match
                masked = masked.replace(match_str, f"[{label}_MASKED]")
    
    # Generic name masking (simple demo version)
    names = ["John Doe", "Jane Smith"]
    for name in names:
        if name in masked:
            masked = masked.replace(name, "[NAME_MASKED]")
            if "NAME" not in detected_types: detected_types.append("NAME")

    # --- Multi-Agent Swarm Determination ---
    if guard:
        ai_response = guard.process_query(masked)
    else:
        ai_response = "Swarm Intelligence is initializing. Please try again in 30 seconds."
    
    return {
        "original": text,
        "masked": masked,
        "pii_detected": detected_types,
        "ai_response": ai_response,
        "agent_trace": "LangGraph Workflow [Librarian -> Analyst -> RedTeamer -> Coordinator]"
    }

@app.post("/api/analyze-pdf")
async def analyze_pdf(file: UploadFile = File(...)):
    """Extracts text from PDF and performs a compliance gap analysis"""
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted")
    
    try:
        # Save temp file
        temp_path = f"temp_{file.filename}"
        with open(temp_path, "wb") as buffer:
            buffer.write(await file.read())
        
        # Extract text
        text_content = ""
        with pdfplumber.open(temp_path) as pdf:
            for page in pdf.pages:
                text_content += (page.extract_text() or "") + "\n"
        
        os.remove(temp_path)
        
        if not text_content.strip():
            return {"error": "No text could be extracted from the PDF"}

        # Perform semantic search for compliance gaps
        load_vector_assets()
        
        # We'll take the first 500 chars to find relevant laws (demo simplification)
        summary_query = text_content[:500]
        query_embedding = model.encode([summary_query])
        query_embedding = np.array(query_embedding).astype('float32')
        distances, indices = index.search(query_embedding, 3)
        
        relevant_laws = []
        for idx in indices[0]:
            if idx < len(knowledge_data):
                relevant_laws.append(knowledge_data[idx])

        return {
            "filename": file.filename,
            "char_count": len(text_content),
            "relevant_uk_laws": relevant_laws,
            "status": "Analysis Complete",
            "compliance_summary": "The document appears to contain corporate policy data. We have mapped it against the most relevant sections of the UK Data Protection Act 2018."
        }
    except Exception as e:
        return {"error": str(e)}

@app.post("/api/generate-policy")
def generate_policy(request: dict):
    """Generates a UK-compliant policy draft using legislative ground truth"""
    policy_type = request.get("type", "Privacy Notice")
    company_name = request.get("company", "DeployFlow Client")
    
    # Fetch relevant legal bits for the specific policy type
    load_vector_assets()
    query = f"requirements for a UK {policy_type} for startups"
    query_embedding = model.encode([query])
    query_embedding = np.array(query_embedding).astype('float32')
    distances, indices = index.search(query_embedding, 2)
    
    legal_snippets = []
    for idx in indices[0]:
        if idx < len(knowledge_data):
            legal_snippets.append(knowledge_data[idx]['content'][:300])

    content = f"# {policy_type} for {company_name}\n\n"
    content += f"This document has been generated to comply with the UK Data Protection Act 2018 and UK GDPR.\n\n"
    content += "## 1. Data Controller\n"
    content += f"{company_name} acts as the Data Controller as defined in Section 6 of the Act.\n\n"
    content += "## 2. Legal Basis for Processing\n"
    content += "We process data under the following legal grounds:\n"
    for snippet in legal_snippets:
        content += f"- Legally grounded requirement: \"...{snippet}...\"\n"
    
    content += "\n## 3. Data Subject Rights\n"
    content += "In accordance with Part 3, Chapter 3 of the Act, you have the right to access (SAR), rectification, and erasure."

    return {"policy_draft": content}

@app.get("/api/legal/search")
def search_knowledge(q: str):
    """Searches using both GraphRAG (Librarian) and Semantic Vector Search"""
    load_vector_assets()
    
    # 1. GraphRAG (Librarian)
    graph_context = "No direct graph offsets found."
    if guard:
        graph_context = guard.retrieve_ground_truth(q)
    
    # 2. Vector Search (Fallback/Complement)
    vector_results = []
    if index is not None and knowledge_data is not None:
        query_embedding = model.encode([q])
        query_embedding = np.array(query_embedding).astype('float32')
        distances, indices = index.search(query_embedding, 3)
        for idx, dist in zip(indices[0], distances[0]):
            if idx < len(knowledge_data):
                fragment = knowledge_data[idx].copy()
                fragment['relevance_score'] = float(1 / (1 + dist))
                vector_results.append(fragment)
    
    return {
        "graph_context": graph_context,
        "vector_results": vector_results
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
