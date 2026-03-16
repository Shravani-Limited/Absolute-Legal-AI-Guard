import json
import os
import random

def merge_ultimate_dataset():
    paths = {
        "augmented": "data/compliance_expert_30k.jsonl",
        "statutes": "data/uk_statutes_full_text.jsonl",
        "caselaw": "data/uk_caselaw_full_text.jsonl",
        "us_federal": "data/harvested_us_federal.jsonl",
        "hf_legal_dir": "data/hf_legal/"
    }
    
    output_file = "data/legal_guard_ultra_master.jsonl"
    final_data = []

    print("🚀 Merging Ultimate Dataset...")

    # 1. Load Augmented Data (32k)
    if os.path.exists(paths["augmented"]):
        with open(paths["augmented"], "r") as f:
            augmented = [json.loads(line) for line in f if line.strip()]
            final_data.extend(augmented)
            print(f"📦 Added {len(augmented)} augmented examples.")

    # 2. Load Full Statutes (1k) - Convert to Q&A with Strict Citations
    if os.path.exists(paths["statutes"]):
        with open(paths["statutes"], "r") as f:
            statutes = [json.loads(line) for line in f if line.strip()]
            for item in statutes:
                # Synthetic Q&A with mandatory Citation Block
                final_data.append({
                    "messages": [
                        {"role": "user", "content": f"Explain the legal provisions in {item['title']} and provide official citations."},
                        {"role": "assistant", "content": f"### [OFFICIAL CITATION: {item['title']}]\n### [SOURCE: {item['source_url']}]\n\n**Legal Summary:**\n{item['full_text'][:1200]}..."}
                    ]
                })
            print(f"🏛️ Added {len(statutes)} legislation extracts with Citations.")

    # 3. Load Case Law (288) - Enforcement of Provenance
    if os.path.exists(paths["caselaw"]):
        with open(paths["caselaw"], "r") as f:
            caselaw = [json.loads(line) for line in f if line.strip()]
            for item in caselaw:
                title = item.get("title") or "Unknown Case"
                final_data.append({
                    "messages": [
                        {"role": "user", "content": f"Summarize the legal reasoning and precedent set in the case: {title}"},
                        {"role": "assistant", "content": f"### [CASE SOURCE: {item.get('source_url', 'Official Record')}]\n### [LICENSE: {item.get('license', 'Open Justice Licence')}]\n\n**Legal Reasoning:**\n{item['full_text'][:2000]}..."}
                    ]
                })
            print(f"⚖️ Added {len(caselaw)} court precedents with Provenance.")

    # 4. Load US Federal (5k) - Establishing Global Bridge
    if os.path.exists(paths["us_federal"]):
        with open(paths["us_federal"], "r") as f:
            us_fed = [json.loads(line) for line in f if line.strip()]
            for item in us_fed:
                final_data.append({
                    "messages": [
                        {"role": "user", "content": f"Analyze the following US Federal legal authority: {item['title']}. How does this apply to global compliance?"},
                        {"role": "assistant", "content": f"### [US FEDERAL AUTHORITY: {item['title']}]\n### [JURISDICTION: USA]\n\n**Legal Interpretation:**\n{item['full_text'][:2500]}..."}
                    ]
                })
            print(f"🇺🇸 Added {len(us_fed)} US Federal authorities for Global Scaling.")
            
    # 5. Load Premium HF Datasets
    if os.path.exists(paths["hf_legal_dir"]):
        import glob
        hf_files = glob.glob(os.path.join(paths["hf_legal_dir"], "*.jsonl"))
        for hf_file in hf_files:
            with open(hf_file, "r") as f:
                hf_data = [json.loads(line) for line in f if line.strip()]
                for item in hf_data:
                    final_data.append({
                        "messages": [
                            {"role": "user", "content": "Explain this legal context or answer based on UK law."},
                            {"role": "assistant", "content": f"### [SOURCE: {item['source']}]\n\n{item['content']}"}
                        ]
                    })
                print(f"💎 Added {len(hf_data)} samples from {os.path.basename(hf_file)}.")

    random.shuffle(final_data)
    
    with open(output_file, "w") as f:
        for entry in final_data:
            f.write(json.dumps(entry) + "\n")

    print(f"🏁 DONE! Ultra Master dataset: {len(final_data)} examples saved to {output_file}")

if __name__ == "__main__":
    merge_ultimate_dataset()
