#!/bin/bash
set -e

echo "🌟 STARTING COMPREHENSIVE LEGAL DATA HARVEST (VERSION 2) 🌟"
export PYTHONPATH=$PYTHONPATH:$(pwd)/src

# 1. Harvest Statutes (Total UK & Regional Coverage)
# echo "🏛️ Step 1: Harvesting Total UK Legislation Metadata (Public, Local, Regional)..."
# ./venv/bin/python -u -c "from uk_statute_harvester import harvest_uk_statutes; regions=['ukpga', 'asp', 'nia', 'anaw', 'ukla', 'uksi', 'ssi', 'wsi', 'nisr']; [harvest_uk_statutes(limit=5000, region=r) for r in regions]"

# 2. Harvest Niche & Sector-Specific Laws (The Ultimate Deep Dive)
echo "🚀 Step 2: Harvesting Ultimate Niche Sector Laws (Space, Satellite, Agriculture, Treaties)..."
./venv/bin/python -u src/harvest_niche.py

# 3. Harvest International Law & Treaties (The Global UK)
echo "🌍 Step 3: Harvesting International Law, Treaties & Retained EU Law..."
./venv/bin/python -u src/harvest_international.py

# 4. Fetch Premium HF Legal Datasets (Global & UK Context)
echo "💎 Step 4: Fetching Premium Community Legal Data..."
./venv/bin/python -u src/fetch_huggingface_legal.py

# 5. Harvest Case Law (Total Court Coverage + Privy Council)
echo "⚖️ Step 5: Harvesting Multi-Court Case Law Metadata..."
./venv/bin/python -u src/uk_caselaw_harvester.py

# 6. Download Full Texts for Statutes (ULTRA Capacity: 60,000 acts)
echo "📥 Step 6: Downloading Full Legislation Texts (The Monolith Deep Dive)..."
./venv/bin/python -u -c "from uk_legislation_full_text import download_full_texts; download_full_texts(input_pattern='data/harvested_uk_statutes_*.jsonl', output_file='data/uk_statutes_full_text.jsonl', limit=60000)"

# 7. Download Full Texts for Case Law (ULTRA Capacity: 25,000 judgments)
echo "📖 Step 7: Downloading Full Case Law Texts (Ultimate Legal Oracle Mastery)..."
./venv/bin/python -u -c "from uk_legislation_full_text import download_full_texts; download_full_texts(input_pattern='data/harvested_uk_caselaw_*.jsonl', output_file='data/uk_caselaw_full_text.jsonl', limit=25000, license_type='Open Justice Licence')"

# 8. Merge everything into the Master Training Set
echo "🔄 Step 8: Merging into Ultra-Master Training Set..."
./venv/bin/python -u src/merge_ultra_dataset.py

echo "🏁 ALL HARVESTING TASKS COMPLETE 🏁"
