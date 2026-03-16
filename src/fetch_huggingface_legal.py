from datasets import load_dataset
import json
import os

def fetch_hf_legal_data():
    output_dir = "data/hf_legal"
    os.makedirs(output_dir, exist_ok=True)
    
    datasets_to_fetch = [
        {"path": "santoshtyss/uk_legislation", "name": "UK Legislation (OGL)", "split": "train"},
        {"path": "malsadi3/uk-legal-qa-dataset", "name": "UK Legal QA", "split": "train"},
        {"path": "isaacus/uk-legislative-long-titles", "name": "UK Legislative Summaries", "split": "test"}
    ]
    
    print("🚀 Fetching Premium Legal Datasets from HuggingFace...")
    
    total_samples = 0
    
    for ds_info in datasets_to_fetch:
        print(f"📥 Loading {ds_info['name']} ({ds_info['path']})...")
        try:
            ds = load_dataset(ds_info['path'], split=ds_info['split'])
            output_file = os.path.join(output_dir, ds_info['path'].replace("/", "_") + ".jsonl")
            
            with open(output_file, "w") as f:
                for item in ds:
                    content = ""
                    if "text" in item: content = item["text"]
                    elif "long_title" in item: content = item["long_title"]
                    elif "instruction" in item and "output" in item:
                        content = f"Instruction: {item['instruction']}\n\nResponse: {item['output']}"
                    
                    if content:
                        record = {
                            "source": ds_info['path'],
                            "text": content,
                            "license": "OGL / CC-BY"
                        }
                        f.write(json.dumps(record) + "\n")
                        total_samples += 1
            print(f"✅ Saved {len(ds)} samples.")
        except Exception as e:
            print(f"❌ Failed: {e}")

    print(f"🏁 DONE! Total Samples: {total_samples}")

if __name__ == "__main__":
    fetch_hf_legal_data()
