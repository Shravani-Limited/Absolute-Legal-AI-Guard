import os
import json
import glob

def merge_ultimate_dataset():
    output_file = "data/legal_guard_ultra_master.jsonl"
    print("🏗️ Consolidating ALL Legal Data into Master Intelligence Corpus...")
    
    patterns = [
        "data/harvested_uk_*.jsonl",
        "data/harvested_reg_*.jsonl",
        "data/hf_legal/*.jsonl"
    ]
    
    total_count = 0
    with open(output_file, "w") as outfile:
        for pattern in patterns:
            files = glob.glob(pattern)
            for fpath in files:
                print(f"  + Ingesting {os.path.basename(fpath)}...")
                with open(fpath, "r") as infile:
                    for line in infile:
                        try:
                            data = json.loads(line)
                            # Normalize into ChatML-like structure or plain text
                            text = ""
                            if "text" in data: text = data["text"]
                            elif "content" in data: text = data["content"]
                            elif "full_text" in data: text = data["full_text"]
                            
                            if len(text) > 50:
                                # Wrap into a simple user/assistant dialogue for SFT
                                messages = [
                                    {"role": "user", "content": "Analyze this legal authority and provide expert context."},
                                    {"role": "assistant", "content": text}
                                ]
                                outfile.write(json.dumps({"messages": messages}) + "\n")
                                total_count += 1
                        except: continue
    print(f"✅ DONE! Master Intelligence Corpus: {total_count} refined samples.")

if __name__ == "__main__":
    merge_ultimate_dataset()
