import json
import os
import glob
from uk_legislation_full_text import download_full_texts

def run_deep_case_harvest():
    print("⚖️ INITIATING PHASE 3.5: DEEP CASE LAW HARVEST (2021-2026) ⚖️")
    
    # Target all court records harvested previously
    input_pattern = "data/harvested_uk_caselaw_*.jsonl"
    output_file = "data/uk_caselaw_full_text.jsonl"
    
    # We want a significant sample for high-tier reasoning
    total_limit = 2500 
    
    print(f"📂 Scanning metadata in {input_pattern}...")
    
    download_full_texts(
        input_pattern=input_pattern,
        output_file=output_file,
        limit=total_limit,
        license_type="Open Justice Licence"
    )
    
    print("\n🏁 DEEP CASE HARVEST COMPLETE.")
    print(f"📊 Dataset Materialization: {output_file} is ready for Phase 4 Training.")

if __name__ == "__main__":
    run_deep_case_harvest()
