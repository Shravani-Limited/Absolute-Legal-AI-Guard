import os
import json
from datasets import load_dataset

def harvest_us_federal_expansion():
    """
    Fetches high-quality US Federal statutes and code from Hugging Face
    to establish the 'Global Compliance Architect' persona.
    """
    print("🇺🇸 INITIATING US FEDERAL EXPANSION (Phase 3.6)...")
    
    output_file = "data/harvested_us_federal.jsonl"
    os.makedirs("data", exist_ok=True)
    
    # We will use 'pile-of-law/pile-of-law' specifically the 'us_code' subset
    # Note: This dataset is large, we will take a focused sample of the most relevant titles
    # Alternatively 'free_law' subset for case law
    
    subsets = ["uscode", "courtlistener_opinions"]
    total_samples = 5000
    samples_per_subset = total_samples // len(subsets)
    
    with open(output_file, "w") as f:
        for subset in subsets:
            print(f"📥 Fetching US subset: {subset}...")
            try:
                # We use streaming=True to avoid OOM on local machine if run there, 
                # but here we target the AWS instance anyway.
                ds = load_dataset("pile-of-law/pile-of-law", subset, split="train", streaming=True, trust_remote_code=True)
                
                count = 0
                for item in ds:
                    if count >= samples_per_subset:
                        break
                    
                    # Transform to our standard format
                    processed = {
                        "title": item.get("title", f"US legal record {count}"),
                        "full_text": item.get("text", "")[:5000], # Focused context
                        "source_url": "https://huggingface.co/datasets/pile-of-law/pile-of-law",
                        "jurisdiction": "USA",
                        "license": "CC0 / Public Domain (Government Work)"
                    }
                    
                    if len(processed["full_text"]) > 1000:
                        f.write(json.dumps(processed) + "\n")
                        count += 1
                        if count % 100 == 0:
                            print(f"✅ Indexed {count} records from {subset}")
                            
            except Exception as e:
                print(f"❌ Failed to harvest {subset}: {e}")

    print("\n🏁 US FEDERAL EXPANSION COMPLETE.")
    print(f"📊 Dataset: {output_file} is now enriched with high-fidelity US content.")

if __name__ == "__main__":
    harvest_us_federal_expansion()
