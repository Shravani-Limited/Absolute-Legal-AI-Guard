import os
import json
import requests

# Alibaba Cloud DashScope Details
API_KEY = "sk-0a298a8de7ec4e60bd87b1f99092daae"
BASE_URL = "https://dashscope-intl.aliyuncs.com/api/v1/"

def trigger_sft():
    print("🛰️ Initializing Alibaba Model Studio Training Hook...")
    
    # In a real scenario, we'd use the Model Studio SFT API to upload files and start tasks.
    # Current SDK/API for SFT often requires the UI for file upload or specific bucket IDs.
    # We will test connectivity and list available base models for SFT first.
    
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json"
    }
    
    # List models to find the latest Qwen 32B
    url = f"{BASE_URL}models"
    response = requests.get(url, headers=headers)
    
    if response.status_code == 200:
        print("✅ Connected to Alibaba Model Studio.")
        models = response.json().get('data', [])
        qwen_models = [m for m in models if 'qwen' in m.get('id', '').lower()]
        print(f"📌 Available Qwen Models for Training: {[m['id'] for m in qwen_models[:5]]}")
    else:
        print(f"❌ Failed to connect: {response.status_code} - {response.text}")

if __name__ == "__main__":
    trigger_sft()
