import os
import sys
import json
import time
import concurrent.futures
from huggingface_hub import hf_hub_download, list_repo_files

MASTER_DIR = "/home/ubuntu/DeployFlow-Guard/data"
PROGRESS_DIR = "/home/ubuntu/DeployFlow-Guard/data/processed_workers"

def log(msg):
    print(f"[{time.strftime('%H:%M:%S')}] {msg}")
    sys.stdout.flush()

def worker_process(filename, worker_id, repo_id):
    os.makedirs(PROGRESS_DIR, exist_ok=True)
    local_dir = f"/home/ubuntu/DeployFlow-Guard/data/hf_downloads/worker_{worker_id}"
    os.makedirs(local_dir, exist_ok=True)
    
    worker_output = os.path.join(MASTER_DIR, f"gigant_stream_worker_{worker_id}.jsonl")
    progress_file = os.path.join(PROGRESS_DIR, f"completed_{worker_id}.txt")
    
    log(f"👷 Worker {worker_id} starting {filename}...")
    try:
        local_path = hf_hub_download(
            repo_id=repo_id, 
            filename=filename, 
            repo_type="dataset", 
            local_dir=local_dir
        )
        
        # Memory-Safe Shell Decompression
        raw_path = local_path.replace(".xz", "")
        log(f"🐚 Worker {worker_id} decompressing {filename}...")
        os.system(f"unxz -f {local_path}")
        
        if os.path.exists(raw_path):
            count = 0
            # Open both files together for streaming
            with open(raw_path, 'r') as f_in, open(worker_output, 'a') as f_out:
                for line in f_in:
                    try:
                        d = json.loads(line)
                        txt = ""
                        for k in ["text", "content", "body", "judgment", "full_text"]:
                            if d.get(k): 
                                txt = d[k]
                                break
                        if txt and len(txt.strip()) > 50:
                            f_out.write(json.dumps({"text": txt.strip()}) + "\n")
                            count += 1
                    except: pass
            
            # Clean up uncompressed file
            os.remove(raw_path)
            log(f"✅ Worker {worker_id} appended {count} records to worker_{worker_id}.jsonl.")
            
            # Save Progress
            with open(progress_file, 'a') as f:
                f.write(filename + "\n")
        else:
            log(f"⚠️ Decompressed file not found for {filename}")
                
    except Exception as e:
        log(f"⚠️ Worker {worker_id} Failure for {filename}: {e}")

def parallel_harvest():
    repo_id = "pile-of-law/pile-of-law"
    patterns = [".jsonl.xz"]
    max_workers = 3 # 3 streams in parallel 
    
    processed = set()
    if os.path.exists(PROGRESS_DIR):
        for f in os.listdir(PROGRESS_DIR):
            with open(os.path.join(PROGRESS_DIR, f), 'r') as fd:
                for line in fd: processed.add(line.strip())
                
    # Also load from old single list if it exists
    old_p = "/home/ubuntu/DeployFlow-Guard/data/processed_hf_files.json"
    if os.path.exists(old_p):
        try:
            with open(old_p, 'r') as fd:
                for item in json.load(fd): processed.add(item)
        except: pass
        
    log(f"🧠 Loaded {len(processed)} completion references from previous runs.")
    
    try:
        all_files = list_repo_files(repo_id, repo_type="dataset")
        target_files = [f for f in all_files if any(p in f for p in patterns) and f not in processed]
        log(f"📂 Found {len(target_files)} remaining files for parallel iteration.")
        
        if not target_files:
            log("✨ No remaining files to process!")
            return

        with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as executor:
            futures = []
            for i, filename in enumerate(target_files):
                worker_id = (i % max_workers) + 1
                futures.append(executor.submit(worker_process, filename, worker_id, repo_id))
                
            concurrent.futures.wait(futures)
            
    except Exception as e:
        log(f"⚠️ Master failure listing {repo_id}: {e}")
    log("✨ Parallel Harvest finished!")

if __name__ == "__main__":
    parallel_harvest()
