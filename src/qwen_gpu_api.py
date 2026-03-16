import torch
from fastapi import FastAPI, HTTPException, Security, Depends
from fastapi.security.api_key import APIKeyHeader
from pydantic import BaseModel
from transformers import AutoModelForCausalLM, AutoTokenizer, TextIteratorStreamer
from fastapi.responses import StreamingResponse
import os
import threading
from starlette.status import HTTP_403_FORBIDDEN

app = FastAPI(title="Zenith Expert Qwen GPU API")

# Security Configuration
API_KEY = "4cc0e4b0944011f59b51530e41332b69be86653d1bb0dffacbf94313c222aee9"
API_KEY_NAME = "X-API-Key"
api_key_header = APIKeyHeader(name=API_KEY_NAME, auto_error=False)

async def get_api_key(api_key_header: str = Security(api_key_header)):
    if api_key_header == API_KEY:
        return api_key_header
    raise HTTPException(
        status_code=HTTP_403_FORBIDDEN, detail="Could not validate credentials"
    )

# Model Configuration - Local Path
MODEL_PATH = "/home/ubuntu/DeployFlow-Guard/legal-ai-guard-9b-zenith-expert"

model = None
tokenizer = None

@app.on_event("startup")
async def load_model():
    global model, tokenizer
    print(f"🚀 Loading Zenith Expert from {MODEL_PATH} on GPU...")
    tokenizer = AutoTokenizer.from_pretrained(MODEL_PATH, trust_remote_code=True)
    model = AutoModelForCausalLM.from_pretrained(
        MODEL_PATH,
        device_map="auto",
        torch_dtype=torch.bfloat16,
        trust_remote_code=True,
        attn_implementation="flash_attention_2"
    )
    print("✅ Zenith Expert loaded successfully on GPU (L40S).")

class GenerateRequest(BaseModel):
    prompt: str
    max_tokens: int = 2048
    temperature: float = 0.7
    top_p: float = 0.95
    stream: bool = False

@app.post("/api/generate")
async def generate(request: GenerateRequest, api_key: str = Depends(get_api_key)):
    if model is None or tokenizer is None:
        raise HTTPException(status_code=503, detail="Model not loaded yet")
    
    inputs = tokenizer(request.prompt, return_tensors="pt").to(model.device)
    
    if not request.stream:
        with torch.no_grad():
            outputs = model.generate(
                **inputs,
                max_new_tokens=request.max_tokens,
                temperature=request.temperature,
                top_p=request.top_p,
                do_sample=True if request.temperature > 0 else False,
                pad_token_id=tokenizer.eos_token_id
            )
        response = tokenizer.decode(outputs[0][inputs.input_ids.shape[1]:], skip_special_tokens=True)
        return {"response": response.strip()}
    else:
        streamer = TextIteratorStreamer(tokenizer, skip_prompt=True, skip_special_tokens=True)
        generation_kwargs = dict(
            **inputs,
            streamer=streamer,
            max_new_tokens=request.max_tokens,
            temperature=request.temperature,
            top_p=request.top_p,
            do_sample=True if request.temperature > 0 else False,
            pad_token_id=tokenizer.eos_token_id
        )
        thread = threading.Thread(target=model.generate, kwargs=generation_kwargs)
        thread.start()
        
        async def stream_generator():
            for new_text in streamer:
                yield new_text

        return StreamingResponse(stream_generator(), media_type="text/plain")

@app.get("/health")
async def health():
    if model is not None:
        return {"status": "ready", "model": "qwen-3.5-9b-zenith"}
    return {"status": "loading"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
