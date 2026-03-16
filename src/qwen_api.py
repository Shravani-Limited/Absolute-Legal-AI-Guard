import torch
from fastapi import FastAPI, HTTPException, Security, Depends
from fastapi.security.api_key import APIKeyHeader
from pydantic import BaseModel
from transformers import AutoModelForCausalLM, AutoTokenizer
import os
import re
from starlette.status import HTTP_403_FORBIDDEN

app = FastAPI(title="Qwen 3.5 9B Abliterated GPU API")

API_KEY = "4cc0e4b0944011f59b51530e41332b69be86653d1bb0dffacbf94313c222aee9"
API_KEY_NAME = "X-API-Key"
api_key_header = APIKeyHeader(name=API_KEY_NAME, auto_error=False)

async def get_api_key(api_key_header: str = Security(api_key_header)):
    if api_key_header == API_KEY:
        return api_key_header
    raise HTTPException(status_code=HTTP_403_FORBIDDEN, detail="Could not validate credentials")

MODEL_ID = "huihui-ai/Huihui-Qwen3.5-9B-abliterated"
model = None
tokenizer = None

@app.on_event("startup")
async def load_model():
    global model, tokenizer
    print(f"🚀 Loading {MODEL_ID} on GPU...")
    try:
        tokenizer = AutoTokenizer.from_pretrained(MODEL_ID, trust_remote_code=True)
        model = AutoModelForCausalLM.from_pretrained(
            MODEL_ID,
            device_map="auto",
            torch_dtype=torch.bfloat16,
            trust_remote_code=True
        )
        print(f"✅ {MODEL_ID} loaded successfully on GPU.")
    except Exception as e:
        print(f"❌ Failed to load model on GPU: {e}")

class GenerateRequest(BaseModel):
    prompt: str
    max_tokens: int = 2048
    temperature: float = 0.7

@app.post("/api/generate")
async def generate(request: GenerateRequest, api_key: str = Depends(get_api_key)):
    if model is None or tokenizer is None:
        raise HTTPException(status_code=503, detail="Model not loaded yet")
    
    messages = [
        {"role": "user", "content": request.prompt}
    ]
    formatted_prompt = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
    inputs = tokenizer(formatted_prompt, return_tensors="pt").to(model.device)
    
    with torch.no_grad():
        outputs = model.generate(
            **inputs, 
            max_new_tokens = request.max_tokens,
            temperature = request.temperature,
            do_sample = True if request.temperature > 0 else False,
            eos_token_id = tokenizer.eos_token_id,
            pad_token_id = tokenizer.eos_token_id
        )
    
    response = tokenizer.decode(outputs[0][inputs.input_ids.shape[1]:], skip_special_tokens=True)
    clean_response = re.sub(r'<think>[\s\S]*?<\/think>', '', response).strip()
    return {"response": clean_response}

class PolicyRequest(BaseModel):
    company: str
    type: str
    jurisdiction: str = "UK"
    plan: str = "PRO"

@app.post("/api/generate-policy")
async def generate_policy(request: PolicyRequest, api_key: str = Depends(get_api_key)):
    if model is None or tokenizer is None:
        raise HTTPException(status_code=503, detail="Model not loaded yet")
    
    prompt = f"""You are an elite legal advisor specializing in {request.jurisdiction} Law.
Task: Draft a comprehensive, professional {request.type} for the company '{request.company}'.

Structure precise Clean Markdown headers with dedicated articles covering intent, definitions, data categories, process methodologies, itemized lists, compliance matrices, and statutory contact frameworks. Use robust terminology. Do not contain meta-dialogue, commentary about prompt setups, or footer greetings."""
    
    messages = [{"role": "user", "content": prompt}]
    formatted_prompt = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
    inputs = tokenizer(formatted_prompt, return_tensors="pt").to(model.device)
    
    with torch.no_grad():
        outputs = model.generate(
            **inputs, 
            max_new_tokens = 2048,
            temperature = 0.6,
            do_sample = True,
            eos_token_id = tokenizer.eos_token_id,
            pad_token_id = tokenizer.eos_token_id
        )
    
    response = tokenizer.decode(outputs[0][inputs.input_ids.shape[1]:], skip_special_tokens=True)
    clean_response = re.sub(r'<think>[\s\S]*?<\/think>', '', response).strip()
    return {"policy_draft": clean_response, "status": "Success"}

@app.get("/health")
async def health():
    return {"status": "ok", "gpu": torch.cuda.is_available(), "model": MODEL_ID}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
