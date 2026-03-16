from datasets import load_dataset
import json
import os

def fetch_hf_legal_data():
    output_dir = "data/hf_legal"
    os.makedirs(output_dir, exist_ok=True)
    
    datasets_to_fetch = [
        {"path": "santoshtyss/uk_legislation", "name": "UK Legislation (OGL)"},
        {"path": "malsadi3/uk-legal-qa-dataset", "name": "UK Legal QA (Commercial Safe)"},
        {"path": "jbochi/english-law-cases", "name": "English Law Cases (OGL)"}
    ]
    
    print("🚀 Fetching Premium Legal Datasets from HuggingFace...")
    
    total_samples = 0
    
    for ds_info in datasets_to_fetch:
        print(f"📥 Loading {ds_info['name']}...")
        try:
            # We use try/except as some datasets might require tokens or have different structures
            ds = load_dataset(ds_info['path'], split="train")
            
            output_file = os.path.join(output_dir, ds_info['path'].replace("/", "_") + ".jsonl")
            
            with open(output_file, "w") as f:
                for item in ds:
                    # Generic normalization to ChatML-friendly content
                    # Most HF datasets have 'text', 'question/answer' or 'instruction/output'
                    content = ""
                    if "text" in item:
                        content = item["text"]
                    elif "instruction" in item and "output" in item:
                        content = f"Instruction: {item['instruction']}\n\nResponse: {item['output']}"
                    elif "question" in item and "answer" in item:
                        content = f"Question: {item['question']}\n\nAnswer: {item['answer']}"
                    
                    if content:
                        record = {
                            "source": ds_info['path'],
                            "content": content,
                            "license": "OGL / Commercially Allowed"
                        }
                        f.write(json.dumps(record) + "\n")
                        total_samples += 1
            
            print(f"✅ Saved {len(ds)} samples from {ds_info['path']}")
            
        except Exception as e:
            print(f"❌ Could not fetch {ds_info['path']}: {e}")

    print(f"🏁 DONE! Total HuggingFace Legal Samples: {total_samples}")

if __name__ == "__main__":
    fetch_hf_legal_data()
