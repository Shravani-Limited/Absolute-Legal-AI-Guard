import datasets
import json
import os
import sys

def log(msg):
    print(msg)
    sys.stdout.flush()

def download_hf_dataset(path, name=None, split="train", output_name=None):
    if not output_name:
        output_name = path.replace("/", "_") + ".jsonl"
    
    output_path = f"data/hf_legal/{output_name}"
    os.makedirs("data/hf_legal", exist_ok=True)
    
    log(f"🚀 Downloading HF Dataset: {path} (config: {name})...")
    try:
        # Load dataset with streaming and trust_remote_code
        ds = datasets.load_dataset(path, name, split=split, streaming=True, trust_remote_code=True)
        
        count = 0
        with open(output_path, "w") as f:
            for record in ds:
                # Flexible text extraction
                text = ""
                # Try common fields
                for field in ["text", "content", "full_text", "body", "judgment", "description", "target", "source"]:
                    if field in record and record[field]:
                        # Handle potential dicts/lists in fields
                        val = record[field]
                        if isinstance(val, str):
                            text = val
                        elif isinstance(val, dict):
                            # Try to extract from common nested fields
                            text = val.get("text", val.get("content", str(val)))
                        break
                
                if text:
                    f.write(json.dumps({"text": text}) + "\n")
                    count += 1
                    if count % 1000 == 0:
                        log(f"📦 Progress {path}: {count} records saved.")
                
                # Limit to 100k records per source for massive piles
                if count >= 100000:
                    log(f"🛑 Reached limit for {path}")
                    break
                    
        log(f"✅ Finished {path}. Total: {count} records.")
    except Exception as e:
        log(f"⚠️ Error downloading {path}: {e}")

def mass_hf_harvest():
    datasets_to_get = [
        {"path": "nlpaueb/multi_eurlex", "name": "all_languages"}, 
        {"path": "lexlms/lex_files", "name": "default"}, 
        {"path": "allenai/multi_lexsum", "name": "v20220616"}, 
        {"path": "malsadi3/uk-legal-qa-dataset"}, 
        {"path": "pile-of-law/pile-of-law", "name": "all"}, # Pile of Law
    ]
    
    for d in datasets_to_get:
        download_hf_dataset(d["path"], d.get("name"))

if __name__ == "__main__":
    mass_hf_harvest()
