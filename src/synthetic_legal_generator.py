import os
import json
import requests
import time
import sys

# Hardcoded for immediate test
GROQ_API_KEY = "[REDACTED_GROQ_KEY]"
# We use the full Omega Master to get diversity
INPUT_FILE = "/home/ubuntu/DeployFlow-Guard/data/gigant_legal_corpus_v4.jsonl"
OUTPUT_FILE = "/home/ubuntu/DeployFlow-Guard/data/synthetic_legal_growth_omega.jsonl"

def generate_synthetic_batch(total_target=2000, start_offset=0):
    print(f"🏗️ Starting Massive Synthetic Intelligence Generation (Target: {total_target})...", flush=True)
    
    if not os.path.exists(INPUT_FILE):
        print(f"❌ Input file {INPUT_FILE} NOT FOUND.", flush=True)
        return

    url = "https://api.groq.com/openai/v1/chat/completions"
    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }
    
    # Check how many we already have to resume
    current_count = 0
    if os.path.exists(OUTPUT_FILE):
        with open(OUTPUT_FILE, "r") as f:
            current_count = sum(1 for _ in f)
        print(f"⏩ Resuming from {current_count} existing samples.", flush=True)

    count = current_count
    line_index = 0
    
    with open(INPUT_FILE, "r") as infile:
        for line in infile:
            line_index += 1
            if line_index <= current_count: continue # Skip what we already have
            
            try:
                data = json.loads(line)
                # Handle different formats (some have 'messages', some have 'text')
                raw_text = ""
                if "messages" in data:
                    raw_text = data["messages"][-1].get("content", "")
                else:
                    raw_text = data.get("text", "")
                
                if len(raw_text) < 200: continue

                print(f"📡 [{count+1}/{total_target}] Generating for authority: {raw_text[:60]}...", flush=True)

                prompt = f"""
                [Senior Partner Instruction]
                Analyze this UK legal authority and create a realistic mock case scenario (scenario).
                Then, explain the expert legal reasoning (reasoning) and cite the authority (authority).
                
                Authority: {raw_text[:3000]}
                
                Output Format (JSON):
                {{
                  "scenario": "...",
                  "reasoning": "...",
                  "authority": "..."
                }}
                """

                payload = {
                    "model": "llama-3.3-70b-versatile",
                    "messages": [{"role": "user", "content": prompt}],
                    "response_format": {"type": "json_object"}
                }

                res = requests.post(url, headers=headers, json=payload, timeout=30)
                if res.status_code == 200:
                    content = res.json()['choices'][0]['message']['content']
                    synth_data = json.loads(content)
                    
                    train_record = {
                        "messages": [
                            {"role": "user", "content": f"Explain the application of {synth_data.get('authority')} via a realistic case scenario."},
                            {"role": "assistant", "content": f"Scenario: {synth_data.get('scenario')}\\n\\nLegal Reasoning: {synth_data.get('reasoning')}"}
                        ]
                    }
                    with open(OUTPUT_FILE, "a") as outfile:
                        outfile.write(json.dumps(train_record) + "\n")
                    count += 1
                    print(f"✅ Success {count}/{total_target}: {synth_data.get('authority')[:30]}...", flush=True)
                elif res.status_code == 429:
                    print("🚫 Rate Limited. Sleeping for 60s...", flush=True)
                    time.sleep(60)
                else:
                    print(f"⚠️ API Error: {res.status_code} - {res.text}", flush=True)
                
                # Small delay to respect rate limits
                time.sleep(1)
                if count >= total_target: break
            except Exception as e:
                print(f"❌ Error at index {line_index}: {e}", flush=True)
                continue

    print(f"🏁 DONE! Total Synthetic Samples: {count}", flush=True)

if __name__ == "__main__":
    # Scalling to 2,000 as requested
    generate_synthetic_batch(total_target=2000)
