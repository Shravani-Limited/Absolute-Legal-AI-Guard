import os
import sys
import json
import lzma
import zipfile
import time
from huggingface_hub import hf_hub_download, list_repo_files

MASTER_OUTPUT = "/home/ubuntu/DeployFlow-Guard/data/gigant_legal_corpus_stream.jsonl"
PROGRESS_FILE = "/home/ubuntu/DeployFlow-Guard/data/processed_hf_files.json"

def log(msg):
    print(f"[{time.strftime('%H:%M:%S')}] {msg}")
    sys.stdout.flush()

def load_processed():
    if os.path.exists(PROGRESS_FILE):
        try:
            with open(PROGRESS_FILE, 'r') as f:
                return set(json.load(f))
        except: pass
    return set()

def save_processed(processed_set):
    with open(PROGRESS_FILE, 'w') as f:
        json.dump(list(processed_set), f)

def append_to_master(text):
    if text and len(text.strip()) > 50:
        with open(MASTER_OUTPUT, "a") as f:
            f.write(json.dumps({"text": text.strip()}) + "\n")

def process_and_flush(local_path):
    count = 0
    log(f"Decompressing and streaming {local_path}...")
    try:
        if local_path.endswith(".zip"):
            with zipfile.ZipFile(local_path, "r") as z:
                for name in z.namelist():
                    if name.endswith(".jsonl"):
                        with z.open(name) as f:
                            for line in f:
                                try:
                                    d = json.loads(line)
                                    append_to_master(d.get("text", ""))
                                    count += 1
                                except: pass
        elif local_path.endswith(".xz"):
            # Use shell unxz for RAM safety
            raw_path = local_path.replace(".xz", "")
            log(f"🐚 Running unxz on {local_path}...")
            os.system(f"unxz -f {local_path}") # This deletes .xz and creates raw_path
            
            if os.path.exists(raw_path):
                with open(raw_path, "r") as f:
                    for line in f:
                        try:
                            d = json.loads(line)
                            txt = ""
                            for k in ["text", "content", "body", "judgment", "full_text"]:
                                if d.get(k):
                                    txt = d[k]
                                    break
                            append_to_master(txt)
                            count += 1
                        except: pass
                
                os.remove(raw_path)
                log(f"🗑️ Deleted uncompressed file {raw_path} to free space.")
                    
        log(f"✅ Appended {count} records to Master.")
    except Exception as e:
        log(f"⚠️ Decompression error: {e}")
        
    # fallback cleanup
    if os.path.exists(local_path):
        os.remove(local_path)
    return count

def stream_harvest():
    targets = [
        {"repo_id": "pile-of-law/pile-of-law", "patterns": [".jsonl.xz"], "subdir": "pile_of_law"}
    ]
    
    processed = load_processed()
    log(f"🧠 Loaded {len(processed)} already processed file references.")
    
    for t in targets:
        repo_id = t["repo_id"]
        patterns = t["patterns"]
        output_subdir = t["subdir"]
        
        log(f"🚀 Listing Hub: {repo_id}...")
        try:
            all_files = list_repo_files(repo_id, repo_type="dataset")
            target_files = [f for f in all_files if any(p in f for p in patterns)]
            log(f"📂 Found {len(target_files)} relevant files in {repo_id}.")
            
            for filename in target_files:
                if filename in processed:
                    log(f"⏩ Skipping {filename} (already processed).")
                    continue
                
                log(f"📥 Downloading {filename}...")
                local_dir = f"/home/ubuntu/DeployFlow-Guard/data/hf_downloads/{output_subdir}"
                os.makedirs(local_dir, exist_ok=True)
                
                try:
                    local_path = hf_hub_download(
                        repo_id=repo_id,
                        filename=filename,
                        repo_type="dataset",
                        local_dir=local_dir
                    )
                    log(f"✅ Saved to: {local_path}")
                    
                    # Stream and Flush
                    process_and_flush(local_path)
                    
                    processed.add(filename)
                    save_processed(processed)
                    
                except Exception as e:
                    log(f"⚠️ Stream Failure for {filename}: {e}")
                    
        except Exception as e:
            log(f"⚠️ Master list error for {repo_id}: {e}")

if __name__ == "__main__":
    stream_harvest()
