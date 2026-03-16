import os
import json
from datasets import load_dataset
import pandas as pd

def download_and_fix_supreme_court():
    """
    Downloads the Supreme Court dataset and handles the schema-cast error
    by converting to pandas and then to JSONL.
    """
    print("🚀 Attempting robust download of Supreme Court dataset...")
    try:
        # Load without strict schema first
        ds = load_dataset("Xixi679/SupremeCourtJudgementCase_Data", split="train")
        
        # Convert to pandas to handle the nested structures gracefully
        df = ds.to_pandas()
        
        output_path = "/home/ubuntu/DeployFlow-Guard/data/hf_supreme_court_uk.jsonl"
        df.to_json(output_path, orient="records", lines=True)
        
        print(f"✅ Success! Saved to {output_path}")
        print(f"📊 Records: {len(df)}")
    except Exception as e:
        print(f"❌ Failed: {e}")

if __name__ == "__main__":
    download_and_fix_supreme_court()
