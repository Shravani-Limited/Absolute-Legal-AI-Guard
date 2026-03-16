import os
import json
from datasets import load_dataset

def acquire_commercial_safe_data():
    """
    Acquires and merges high-quality UK legal and data protection datasets 
    that are explicitly confirmed for Commercial Use (OGL v3.0, Apache 2.0, etc.)
    """
    print("🚀 Starting Commercial-Safe 'Titan' Data Acquisition...")
    datasets_to_merge = []

    # 1. UK Legislation (OGL v3.0 - Commercial Safe)
    # Source: mirrors of legislation.gov.uk
    print("📂 Loading UK Legislation (OGL v3.0)...")
    try:
        # Using a reliable mirror or direct metadata
        uk_statutes = load_dataset("santoshtyss/uk_legislation", split="train", streaming=True)
        count = 0
        for item in uk_statutes:
            if count >= 3000: break # Keep it balanced
            text = item.get("text", "")
            if len(text) > 100:
                # Create a synthetic instruction for the statutes
                datasets_to_merge.append({
                    "messages": [
                        {"role": "user", "content": "Analyze the following UK legislation text and summarize its key compliance requirements for a business operating in the UK."},
                        {"role": "assistant", "content": text[:3000]} # Truncate to fit model context
                    ]
                })
                count += 1
        print(f"✅ Added {count} examples from UK Legislation.")
    except Exception as e:
        print(f"❌ Failed to load UK Statutes: {e}")

    # 2. Lawyer-Instruct (Apache 2.0 - Commercial Safe)
    print("📂 Loading Alignment-Lab-AI/Lawyer-Instruct (Apache 2.0)...")
    try:
        lawyer_instruct = load_dataset("Alignment-Lab-AI/Lawyer-Instruct", split="train")
        count = 0
        for item in lawyer_instruct:
            if count >= 5000: break
            datasets_to_merge.append({
                "messages": [
                    {"role": "user", "content": item["instruction"] + (f"\n\nInput: {item['input']}" if item.get('input') else "")},
                    {"role": "assistant", "content": item["output"]}
                ]
            })
            count += 1
        print(f"✅ Added {count} examples from Lawyer-Instruct.")
    except Exception as e:
        print(f"❌ Failed to load Lawyer-Instruct: {e}")

    # 3. UK Legal QA (OGL v3.0 - Commercial Safe)
    print("📂 Loading malsadi3/uk-legal-qa-dataset (OGL v3.0)...")
    try:
        uk_legal = load_dataset("malsadi3/uk-legal-qa-dataset", split="train")
        for item in uk_legal:
            prompt = item["instruction"]
            if item.get("input"):
                prompt += f"\n\nContext: {item['input']}"
            datasets_to_merge.append({
                "messages": [
                    {"role": "user", "content": prompt},
                    {"role": "assistant", "content": item["output"]}
                ]
            })
        print(f"✅ Added {len(uk_legal)} examples from UK Legal QA.")
    except Exception as e:
        print(f"❌ Failed to load UK Legal QA: {e}")

    # 4. Merge existing user-provided compliance data
    existing_data_path = "data/compliance_train.jsonl"
    if os.path.exists(existing_data_path):
        with open(existing_data_path, "r") as f:
            existing_count = 0
            for line in f:
                if line.strip():
                    datasets_to_merge.append(json.loads(line))
                    existing_count += 1
        print(f"✅ Merged {existing_count} existing user examples.")

    # Save the "Commercial Titan" Dataset
    titan_path = "data/compliance_titan_commercial.jsonl"
    os.makedirs("data", exist_ok=True)
    with open(titan_path, "w") as f:
        for entry in datasets_to_merge:
            f.write(json.dumps(entry) + "\n")
    
    print(f"\n🏁 DONE! Commercial-Safe Titan Dataset created at: {titan_path}")
    print(f"📊 Total Training Examples: {len(datasets_to_merge)}")
    print("⚠️  Legal Reminder: Please ensure you include the OGL v3.0 attribution in your final product.")

if __name__ == "__main__":
    acquire_commercial_safe_data()
