from fastapi import FastAPI, HTTPException, File, UploadFile, Form
from pydantic import BaseModel
from typing import List, Optional
import re
import uuid
import json
from datetime import datetime, timedelta
import os
from sqlalchemy.orm import Session
from fastapi import Depends
import shutil
from pathlib import Path

# --- Unstructured.io Imports ---
from unstructured.partition.pdf import partition_pdf

# --- RAG Imports ---
from rag_retriever import RAGRetriever

# Internal Imports
import models
from database import engine, SessionLocal

# Database Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# AI Model Configuration
MODEL_PATH = "/app/trained_model_backup"
BASE_MODEL_ID = "Qwen/Qwen2.5-14B-Instruct"

app = FastAPI(title="Aegis Legal AI Guard")

# CORS Configuration
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with specific domains
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {
        "message": "Welcome to Aegis Legal AI Guard API",
        "documentation": "/docs",
        "status": "Aegis Legal AI Guard - 100% Operational (Phase 4)",
        "jurisdiction": "Multi-Jurisdictional (UK/US/Global)",
        "framework": "DPA 2018 / UK GDPR / US Federal Code",
        "model": "Zenith-32B-Universal-Master"
    }

# Data Models
class LoginRequest(BaseModel):
    email: str
    password: str

class RecaptchaRequest(BaseModel):
    token: str
    action: str

class ScanRequest(BaseModel):
    text: str
    jurisdiction: Optional[str] = "UK"
    history: Optional[List[dict]] = None
    plan: Optional[str] = "STARTER"

class SARRequest(BaseModel):
    subject_name: str
    data_highlights: str
    jurisdiction: Optional[str] = "UK"

class SARAutoRequest(BaseModel):
    email: str
    jurisdiction: Optional[str] = "UK"

class PolicyRequest(BaseModel):
    company: str
    type: str
    jurisdiction: Optional[str] = "UK"
    plan: Optional[str] = "PRO"

class UserUpdate(BaseModel):
    role: Optional[str] = None
    status: Optional[str] = None

class CreateAdminRequest(BaseModel):
    email: str
    password: str
    name: str
    role: str

class ScanResponse(BaseModel):
    original_text: str
    masked_text: str
    violations: List[str]
    risk_score: str
    timestamp: str
    interaction_id: Optional[int] = None

class FeedbackRequest(BaseModel):
    interaction_id: int
    feedback: int # 1 for positive, -1 for negative
    correction: Optional[str] = None

# Mock PII Detection Logic (UK Focused)
UK_PATTERNS = {
    "UK_POSTCODE": r"([A-Z]{1,2}[0-9][A-Z0-9]? [0-9][A-Z]{2})",
    "UK_NI": r"([A-Z]{2}[0-9]{6}[A-D])",
    "NHS_ID": r"(\d{3} \d{3} \d{4})",
    "EMAIL": r"[\w\.-]+@[\w\.-]+\.\w+",
    "PHONE": r"(\+44|0)7\d{9}"
}

def mask_pii(text: str):
    global guard
    if guard and guard.security_manager:
        return guard.security_manager.mask(text)
    
    # Fallback to local regex if guard is not initialized
    violations = []
    masked_text = text
    for entity, pattern in UK_PATTERNS.items():
        matches = re.findall(pattern, masked_text)
        if matches:
            violations.append(entity)
            masked_text = re.sub(pattern, f"[{entity}]", masked_text)
    
    risk_score = "Low"
    if len(violations) > 2: risk_score = "High"
    elif len(violations) > 0: risk_score = "Medium"
    
    return masked_text, violations, risk_score

@app.post("/api/scan", response_model=ScanResponse)
async def scan_text(request: ScanRequest, db: Session = Depends(get_db)):
    masked, violations, risk = mask_pii(request.text)
    
    # Log Interaction
    interaction = models.Interaction(
        prompt=request.text,
        response=masked,
        timestamp=datetime.utcnow()
    )
    db.add(interaction)
    db.commit()
    db.refresh(interaction)
    
    return {
        "original_text": request.text,
        "masked_text": masked,
        "violations": violations,
        "risk_score": risk,
        "timestamp": datetime.now().isoformat(),
        "interaction_id": interaction.id
    }

@app.post("/api/ai/scan")
async def ai_scan(request: ScanRequest, db: Session = Depends(get_db)):
    global guard
    global rag_engine
    if not guard:
        raise HTTPException(status_code=503, detail="AI Model is still loading or failed to initialize")
    
    # Pre-flight Guardrail Check
    safety_verdict = guard.guardrail.check(request.text)
    if "UNSAFE" in safety_verdict:
        raise HTTPException(status_code=403, detail=f"Blocked by Security Guardrail: {safety_verdict}")

    try:
        # --- RAG INTERCEPT: Retrieve exact laws before asking the LLM ---
        rag_context = ""
        if rag_engine:
            law_text = rag_engine.search_law(request.text)
            if "No specific UK statutes found" not in law_text and "No sovereign knowledge base" not in law_text:
                rag_context = f"\n\n[SYSTEM CONTEXT - EXACT LAWRETRIEVED FROM SOVEREIGN DATABASE]:\n{law_text}\n\nPlease base your answer strictly on the above law.\n"
        
        augmented_prompt = request.text + rag_context
        
        determination = guard.process_query(
            request.text,
            rag_context=rag_context,
            history=request.history, 
            jurisdiction=request.jurisdiction,
            plan=request.plan
        )
        
        # Log Interaction
        interaction = models.Interaction(
            prompt=request.text,
            response=determination,
            timestamp=datetime.utcnow()
        )
        db.add(interaction)
        db.commit()
        db.refresh(interaction)
        
        return {
            "determination": determination, 
            "status": "Success",
            "interaction_id": interaction.id
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

from fastapi.responses import StreamingResponse

@app.post("/api/ai/stream")
async def ai_stream(request: ScanRequest, db: Session = Depends(get_db)):
    global guard
    global rag_engine
    if not guard:
        raise HTTPException(status_code=503, detail="AI Model is still loading or failed to initialize")
    
    # Pre-flight Guardrail Check
    safety_verdict = guard.guardrail.check(request.text)
    if "UNSAFE" in safety_verdict:
        raise HTTPException(status_code=403, detail=f"Blocked by Security Guardrail: {safety_verdict}")

    # --- RAG INTERCEPT: Retrieve exact laws before asking the LLM ---
    rag_context = ""
    if rag_engine:
        law_text = rag_engine.search_law(request.text)
        if "No specific UK statutes found" not in law_text and "No sovereign knowledge base" not in law_text:
            rag_context = f"\n\n[SYSTEM CONTEXT - EXACT LAW RETRIEVED FROM SOVEREIGN DATABASE]:\n{law_text}\n\nPlease base your answer strictly on the above law.\n"
    
    augmented_prompt = request.text + rag_context

    return StreamingResponse(
        guard.process_query_stream(
            request.text,
            rag_context=rag_context,
            history=request.history, 
            jurisdiction=request.jurisdiction,
            plan=request.plan
        ),
        media_type="text/event-stream"
    )

@app.post("/api/ai/sar")
async def ai_sar(request: SARRequest):
    global guard
    if not guard:
        raise HTTPException(status_code=503, detail="AI Model is still loading or failed to initialize")
    
    try:
        letter = guard.generate_sar(request.subject_name, request.data_highlights, jurisdiction=request.jurisdiction)
        return {"letter": letter}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/admin/sar/auto")
async def ai_sar_auto(request: SARAutoRequest, db: Session = Depends(get_db)):
    """Automate Data Collation & SAR generation for an email."""
    global guard
    if not guard:
        raise HTTPException(status_code=503, detail="AI Model is still loading or failed to initialize")
    
    # 1. Fetch User Record
    user = db.query(models.User).filter(models.User.email == request.email).first()
    if not user:
        raise HTTPException(
            status_code=404, 
            detail=f"Subject record for '{request.email}' not found in the Zenith database. Automated collation requires an existing user profile."
        )
        
    # 2. Collate Data (The \"Automated Harvester\" step)
    interaction_count = db.query(models.Interaction).filter(models.Interaction.user_id == user.id).count()
    audit_logs = db.query(models.AuditLog).filter(models.AuditLog.user_id == user.id).order_by(models.AuditLog.timestamp.desc()).limit(5).all()
    sub_info = "None"
    if user.subscription:
        sub_info = f"{user.subscription.plan.upper()} Plan ({user.subscription.status})"
    
    recent_actions = ", ".join([log.action or "Unknown" for log in audit_logs]) if audit_logs else "No recent audit logs"
    
    data_highlights = (
        f"Profile: ID {user.id}, Joined {user.created_at.strftime('%Y-%m-%d')}\n"
        f"Subscription: {sub_info}\n"
        f"Platform Activity: {interaction_count} prompt interactions recorded\n"
        f"Recent System Actions: {recent_actions}"
    )
    
    try:
        # 3. Agentic Swarm Processing
        letter = guard.generate_sar(user.name or user.email, data_highlights, jurisdiction=request.jurisdiction)
        return {
            "letter": letter,
            "collated_data": data_highlights
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/generate-policy")
async def generate_policy(request: PolicyRequest, db: Session = Depends(get_db)):
    global guard
    if not guard:
        raise HTTPException(status_code=503, detail="AI Model is still loading or failed to initialize")
    
    try:
        policy_draft = guard.generate_policy(
            request.company, 
            request.type, 
            jurisdiction=request.jurisdiction,
            plan=request.plan
        )
        
        # Log Interaction as a special type or just as a general prompt
        interaction = models.Interaction(
            prompt=f"GENERATE_POLICY: {request.type} for {request.company}",
            response=policy_draft,
            timestamp=datetime.utcnow()
        )
        db.add(interaction)
        db.commit()
        
        return {
            "policy_draft": policy_draft,
            "status": "Success"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/analyze-pdf")
async def analyze_pdf(
    file: UploadFile = File(...), 
    plan: str = Form("PRO"),
    db: Session = Depends(get_db)
):
    """Next-Level Analysis using Unstructured.io for PDF parsing"""
    global guard
    if not guard:
        raise HTTPException(status_code=503, detail="AI Model is still loading")
    
    # Save file temporarily for Unstructured to process
    temp_dir = Path("data/uploads")
    temp_dir.mkdir(parents=True, exist_ok=True)
    file_path = temp_dir / file.filename
    
    try:
        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # 🧪 Step 1: Deep Partitioning with Unstructured
        print(f"📄 [Unstructured] Partitioning legal document: {file.filename}...")
        elements = partition_pdf(filename=str(file_path))
        
        # Join elements into a coherent structured text
        text_content = "\n\n".join([str(el) for el in elements])
        
        # 🧠 Step 2: Feed into LlamaIndex for persistent memory
        guard.add_legal_documents([text_content])
        
        # ⚖️ Step 3: Swarm Analysis
        analysis = guard.process_query(
            f"Perform a deep compliance audit on this policy document. Identify gaps vs UK GDPR and DPA 2018: {text_content[:4000]}",
            plan=plan,
            skip_guardrail=True
        )
        
        return {
            "compliance_summary": analysis,
            "filename": file.filename,
            "elements_detected": len(elements),
            "status": "Success - Document added to local Sovereignty Store"
        }
    except Exception as e:
        print(f"❌ PDF Audit Failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if file_path.exists():
            file_path.unlink() # Cleanup

@app.get("/api/ai/history")
async def get_chat_history(db: Session = Depends(get_db)):
    # Retrieve last 50 interactions
    interactions = db.query(models.Interaction).order_by(models.Interaction.timestamp.desc()).limit(50).all()
    
    history = []
    for i in interactions:
        history.append({
            "id": str(i.id),
            "type": "user",
            "content": i.prompt,
            "timestamp": i.timestamp.isoformat()
        })
        history.append({
            "id": f"{i.id}-ai",
            "type": "ai",
            "content": i.response,
            "timestamp": i.timestamp.isoformat()
        })
    
    # Reverse to show oldest first
    return history[::-1]
@app.post("/api/feedback")
async def submit_feedback(request: FeedbackRequest, db: Session = Depends(get_db)):
    interaction = db.query(models.Interaction).filter(models.Interaction.id == request.interaction_id).first()
    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")
    
    interaction.feedback = request.feedback
    if request.correction:
        interaction.correction = request.correction
    
    db.commit()
    return {"status": "Feedback recorded", "id": interaction.id}

# Global Swarm Instance
guard = None
rag_engine = None
model = None
index = None
knowledge_data = None

# Database Initialization
models.Base.metadata.create_all(bind=engine)

@app.on_event("startup")
async def startup_event():
    global guard
    global rag_engine
    
    print("🕸️ Loading Sovereign RAG Engine...")
    try:
        rag_engine = RAGRetriever()
    except Exception as e:
        print(f"⚠️ Failed to load RAG Engine: {e}")
        
    print("🕸️ Loading Agentic Swarm...")
    # Only load heavy AI models if not in a pure API test mode
    if os.getenv("LOAD_AI_MODELS", "true").lower() == "true":
        from agentic_guard import AgenticGuard
        try:
            vllm_url = os.getenv("VLLM_URL", "http://vllm:8000/v1")
            model_id = os.getenv("MODEL_ID", "legal-guard")
            guard = AgenticGuard(vllm_url=vllm_url, model_id=model_id)
            print(f"✅ AgenticGuard connected to vLLM at {vllm_url}")

            # --- [NEW] Seed legal knowledge ---
            try:
                fragments_path = "data/dpa_2018_fragments.json"
                if os.path.exists(fragments_path):
                    with open(fragments_path, 'r') as f:
                        fragments = json.load(f)
                        texts = [f"{item['title']}\n\n{item['content']}" for item in fragments]
                        guard.add_legal_documents(texts)
                        print(f"📦 [Startup] Seeded {len(texts)} DPA 2018 fragments.")
            except Exception as se:
                print(f"⚠️ [Startup] Knowledge seeding failed: {se}")
            
            # Initialize GPU Monitor
            try:
                import pynvml
                pynvml.nvmlInit()
                print("✅ NVML Initialized for Zenith Telemetry")
            except Exception as e:
                print(f"⚠️ NVML Init Failed: {e}")
        except Exception as e:
            print(f"❌ Failed to connect AgenticGuard: {e}")
    else:
        print("⚠️ AI Models skipped (LOAD_AI_MODELS=false)")

@app.post("/api/auth/login")
async def login(request: LoginRequest, db: Session = Depends(get_db)):
    # Simple demo auth - in production use hashed passwords
    from sqlalchemy import func
    print(f"DEBUG: Login attempt for email: '{request.email}'")
    user = db.query(models.User).filter(func.lower(models.User.email) == func.lower(request.email)).first()
    print(f"DEBUG: User found: {user}")
    
    if not user:
        # Check all users to see what else is in there
        all_emails = [u.email for u in db.query(models.User).all()]
        print(f"DEBUG: All emails in DB: {all_emails}")
        raise HTTPException(status_code=404, detail="No account found with this email address")
    
    # For demo, we check if password is 'Admin123!'
    if request.password != "Admin123!":
        raise HTTPException(status_code=401, detail="Incorrect password")
    
    return {
        "token": "demo-jwt-token-" + str(uuid.uuid4()),
        "user": {
            "id": user.id,
            "email": user.email,
            "name": user.name,
            "role": user.role,
            "status": "Active"
        }
    }

@app.post("/api/recaptcha/verify")
async def verify_recaptcha(request: RecaptchaRequest):
    """Verify reCAPTCHA v3 token with Google"""
    secret_key = os.getenv("RECAPTCHA_SECRET_KEY")
    
    if not secret_key:
        print("⚠️ RECAPTCHA_SECRET_KEY not set. Allowing in demo mode.")
        return {"success": True, "score": 1.0}
    
    try:
        import httpx
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://www.google.com/recaptcha/api/siteverify",
                data={
                    "secret": secret_key,
                    "response": request.token
                }
            )
            result = response.json()
            return result
    except Exception as e:
        print(f"❌ reCAPTCHA verification error: {e}")
        # In case of error, if we don't want to block users during setup
        return {"success": True, "score": 0.5, "warning": "Verification failed, allowing in fallback mode"}

# --- Admin Routes (Matches Frontend AdminExtendedService) ---

@app.get("/api/admin/subscriptions")
def get_admin_subscriptions(db: Session = Depends(get_db)):
    """Fetch all subscriptions for Admin Dashboard"""
    subs = db.query(models.Subscription).all()
    # Serialize manually or use Pydantic schema (simplified here)
    return {
        "subscriptions": [
            {
                "id": s.id,
                "user": {"email": s.user.email if s.user else "Unknown"},
                "plan": s.plan,
                "status": s.status,
                "amount": s.amount
            } for s in subs
        ],
        "pagination": {"total": len(subs), "page": 1}
    }

@app.get("/api/admin/system/health")
def get_system_health():
    """Fetch system health metrics for Admin Dashboard"""
    import psutil
    cpu = psutil.cpu_percent()
    mem = psutil.virtual_memory()
    
    # GPU Metrics via NVML
    gpu_metrics = {
        "vram_used": 0,
        "vram_total": 0,
        "utilization": 0,
        "temperature": 0,
        "active": False
    }
    
    try:
        import pynvml
        device_count = pynvml.nvmlDeviceGetCount()
        if device_count > 0:
            handle = pynvml.nvmlDeviceGetHandleByIndex(0)
            mem_info = pynvml.nvmlDeviceGetMemoryInfo(handle)
            util = pynvml.nvmlDeviceGetUtilizationRates(handle)
            temp = pynvml.nvmlDeviceGetTemperature(handle, pynvml.NVML_TEMPERATURE_GPU)
            
            gpu_metrics = {
                "vram_used": mem_info.used // (1024 * 1024),
                "vram_total": mem_info.total // (1024 * 1024),
                "utilization": util.gpu,
                "temperature": temp,
                "active": True
            }
    except Exception as e:
        print(f"⚠️ Health Check GPU Fetch Failed: {e}")

    return {
        "status": "healthy",
        "uptime": "99.99%",
        "uptimeSeconds": 86400,
        "latency": "45ms",
        "metrics": {
            "totalUsers": 1,
            "activeUsers": 1,
            "recentActivity": 5,
            "memory": {
                "used": mem.used,
                "total": mem.total,
                "percentage": mem.percent
            },
            "cpu": {
                "percentage": cpu
            },
            "storage": {
                "percentage": 15.4
            },
            "gpu": gpu_metrics
        },
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/admin/stats")
def get_system_stats(db: Session = Depends(get_db)):
    """Fetch system stats for Admin Dashboard"""
    user_count = db.query(models.User).count()
    return {
        "users": {
            "total": user_count,
            "newToday": 1,
            "newThisWeek": 1,
            "newThisMonth": 1,
            "activeToday": 1,
            "activeThisWeek": 1
        },
        "activity": {
            "totalLogins": 10,
            "loginsToday": 2,
            "totalActions": 150,
            "actionsToday": 12
        },
        "timestamp": datetime.now().isoformat()
    }

@app.get("/api/admin/analytics")
def get_admin_analytics(db: Session = Depends(get_db)):
    """Fetch analytics stats"""
    user_count = db.query(models.User).count()
    sub_count = db.query(models.Subscription).filter(models.Subscription.status == "active").count()
    
    return {
        "revenue": {"total": sub_count * 29.99, "growth": 12.5}, # Mock calculation
        "subscriptions": {"total": sub_count, "active": sub_count},
        "users": {"total": user_count, "activeThisMonth": int(user_count * 0.8)}
    }

@app.get("/api/admin/users")
def get_users(limit: int = 50, db: Session = Depends(get_db)):
    """Fetch all users for Admin Dashboard"""
    users = db.query(models.User).limit(limit).all()
    return {
        "users": [
            {
                "id": u.id,
                "email": u.email,
                "name": u.name,
                "role": u.role,
                "status": "ACTIVE", # Defaulting as models don't have it yet
                "createdAt": u.created_at.isoformat()
            } for u in users
        ],
        "pagination": {"total": len(users), "page": 1, "limit": limit, "pages": 1}
    }

@app.post("/api/admin/users/create-admin")
async def create_admin(request: CreateAdminRequest, db: Session = Depends(get_db)):
    """Create a new admin user"""
    # Check if exists
    existing = db.query(models.User).filter(models.User.email == request.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="User already exists")
    
    new_user = models.User(
        id=str(uuid.uuid4()),
        email=request.email,
        name=request.name,
        role=request.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return {"message": "Admin user created", "user": {"id": new_user.id, "email": new_user.email}}

@app.patch("/api/admin/users/{user_id}/role")
async def update_user_role(user_id: str, request: UserUpdate, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if request.role:
        user.role = request.role
        db.commit()
    
    return {"message": "User role updated"}

@app.patch("/api/admin/users/{user_id}/status")
async def update_user_status(user_id: str, request: UserUpdate, db: Session = Depends(get_db)):
    # models.User doesn't have status yet, so we just mock the success
    return {"message": "User status updated (Mocked as schema does not support status yet)"}

@app.delete("/api/admin/users/{user_id}")
async def delete_user(user_id: str, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully"}

@app.get("/api/admin/subscriptions")
async def get_all_subscriptions(limit: int = 100, db: Session = Depends(get_db)):
    """Fetch all subscriptions for Admin visibility"""
    subs = db.query(models.Subscription).limit(limit).all()
    return {
        "subscriptions": [
            {
                "id": s.id,
                "user_id": s.user_id,
                "plan": s.plan,
                "status": s.status,
                "amount": s.amount,
                "currency": s.currency,
                "current_period_end": s.current_period_end.isoformat() if s.current_period_end else None
            } for s in subs
        ]
    }

@app.get("/api/stats")
async def get_stats():
    # Mock stats based on user report
    return {
        "total_scans": 1240,
        "pii_blocked": 450,
        "compliance_score": 98,
        "risk_trends": [
            {"date": (datetime.now() - timedelta(days=i)).strftime("%Y-%m-%d"), "violations": (i*10) % 25}
            for i in range(30, 0, -1)
        ]
    }

@app.post("/api/report/generate")
async def generate_report(type: str):
    return {
        "report_id": str(uuid.uuid4()),
        "type": type,
        "status": "Generated",
        "download_url": f"/reports/{type}_2026.pdf"
    }

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "sovereign_status": "UK_SECURE"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
