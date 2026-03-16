import os
import glob
from uk_caselaw_harvester import harvest_uk_caselaw
from uk_statute_harvester import harvest_uk_statutes
from uk_legislation_full_text import download_full_texts

import sys

def run_mega_harvest():
    print("🌟 INITIALIZING UNITED KINGDOM UNIFIED HARVEST 🌟", flush=True)
    
    # 1. Harvest Statutes (Legislation.gov.uk)
    # Tapping into Regional Feeds for Scotland, NI, and Wales
    regions = ["all", "asp", "nia", "anaw", "uksi"]
    for reg in regions:
        harvest_uk_statutes(limit=3000, region=reg)
    
    # 2. Harvest Case Law (National Archives)
    courts = [
        "uksc", "ukpc", "ewca/civ", "ewca/crim", "ewhc/admin", "ewhc/ch", 
        "ewhc/kb", "ewhc/comm", "ewhc/fam", "ewhc/pat", "ewhc/tcc", 
        "ewcop", "ewfc", "ukut/iac", "ukut/tcc", "ukut/aac", "ukut/lc",
        "ukftt/tc", "ukftt/grc", "eat", "siac"
    ]
    years = [2021, 2022, 2023, 2024, 2025, 2026] # Prioritize recent years for regional relevance
    for court in courts:
        harvest_uk_caselaw(court=court, years=years)
        
    print("\n🌟 PHASE 2: DOWNLOADING FULL TEXTS 🌟", flush=True)
    
    # 3. Download Statutes from all region files
    statute_files = glob.glob("data/harvested_uk_statutes_*.jsonl")
    for sf in statute_files:
        region_name = os.path.basename(sf).replace("harvested_uk_statutes_", "").replace(".jsonl", "")
        download_full_texts(
            input_file=sf,
            output_file="data/uk_statutes_full_text.jsonl",
            limit=2000,
            license_type="OGL v3.0"
        )
    
    # 4. Download Case Law
    case_files = glob.glob("data/harvested_uk_caselaw_*.jsonl")
    for cf in case_files:
        court_name = os.path.basename(cf).replace("harvested_uk_caselaw_", "").replace(".jsonl", "")
        download_full_texts(
            input_file=cf,
            output_file=f"data/uk_caselaw_full_text.jsonl", 
            limit=300, 
            license_type="Open Justice Licence"
        )

    print("\n🌟 PHASE 3: UPDATING ULTRA-MASTER 🌟", flush=True)
    # Trigger the merger to include new data in the training set
    from merge_ultra_dataset import merge_ultimate_dataset
    merge_ultimate_dataset()

    print("\n🏁 MEGA-HARVEST COMPLETE! 🏁", flush=True)
    print("Model training will pick up this new data on the next run.")

if __name__ == "__main__":
    run_mega_harvest()
