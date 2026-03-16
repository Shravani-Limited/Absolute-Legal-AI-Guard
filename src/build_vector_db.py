import json
import os
import glob

def build_simple_index():
    """
    A lightweight search index for RAG support using semantic chunks.
    """
    source_file = "data/legal_guard_ultra_master.jsonl"
    output_index = "data/legal_search_index.json"
    
    print("📚 Building Vector-Style Search Index from Master Corpus...")
    
    index_data = []
    if not os.path.exists(source_file):
        print("❌ Master corpus not found.")
        return

    with open(source_file, "r") as f:
        for line in f:
            try:
                data = json.loads(line)
                messages = data.get("messages", [])
                if len(messages) > 1:
                    content = messages[1].get("content", "")
                    # Chunking: for now simple slicing, later use sentence-transformers
                    index_data.append({
                        "snippet": content[:500],
                        "full_len": len(content)
                    })
            except: continue
            if len(index_data) > 5000: break # Baseline limit

    with open(output_index, "w") as f:
        json.dump(index_data, f)
    
    print(f"✅ Index built with {len(index_data)} semantic nodes.")

if __name__ == "__main__":
    build_simple_index()
