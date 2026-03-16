import os
import sys
import json
import zipfile
import lzma
from huggingface_hub import hf_hub_download, list_repo_files

def log(msg):
    print(msg)
    sys.stdout.flush()

def process_file(local_path, output_subdir):
    """
    Processes downloaded files (ZIP, XZ, JSONL) into a unified format.
    """
    raw_dir = f"data/hf_raw/{output_subdir}"
    os.makedirs(raw_dir, exist_ok=True)
    
    if local_path.endswith(".zip"):
        log(f"📦 Extracting ZIP: {local_path}...")
        with zipfile.ZipFile(local_path, 'r') as zip_ref:
            zip_ref.extractall(raw_dir)
        log(f"✅ Extracted to {raw_dir}")
    elif local_path.endswith(".xz"):
        log(f"📦 Decompressing XZ: {local_path}...")
        target_jsonl = os.path.join(raw_dir, os.path.basename(local_path).replace(".xz", ""))
        with lzma.open(local_path, "rt") as f_in:
            with open(target_jsonl, "w") as f_out:
                for line in f_in:
                    f_out.write(line)
        log(f"✅ Decompressed to {target_jsonl}")

def download_hf_files_directly(repo_id, include_patterns, output_subdir):
    log(f"🚀 Direct Download from HF Hub: {repo_id}...")
    local_dir = f"data/hf_downloads/{output_subdir}"
    os.makedirs(local_dir, exist_ok=True)
    
    try:
        all_files = list_repo_files(repo_id, repo_type="dataset")
        target_files = []
        for f in all_files:
            for pattern in include_patterns:
                if pattern in f:
                    target_files.append(f)
                    break
        
        log(f"📂 Found {len(target_files)} target files in {repo_id}.")
        
        for filename in target_files[:15]: 
            log(f"📥 Downloading {filename}...")
            local_path = hf_hub_download(
                repo_id=repo_id,
                filename=filename,
                repo_type="dataset",
                local_dir=local_dir
            )
            log(f"✅ Downloaded to {local_path}")
            process_file(local_path, output_subdir)
            
    except Exception as e:
        log(f"⚠️ Error downloading from {repo_id}: {e}")

def mass_hf_direct_harvest():
    targets = [
        {
            "repo_id": "lexlms/lex_files", 
            "patterns": ["uk_legislation.zip", "uk_courts_cases.zip", "eurlex.zip"],
            "subdir": "lex_files"
        },
        {
            "repo_id": "pile-of-law/pile-of-law", 
            "patterns": [".jsonl.xz"],
            "subdir": "pile_of_law"
        }
    ]
    
    for t in targets:
        download_hf_files_directly(t["repo_id"], t["patterns"], t["subdir"])

if __name__ == "__main__":
    mass_hf_direct_harvest()
