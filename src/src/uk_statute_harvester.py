import requests
import xml.etree.ElementTree as ET
import time
import os
import json

def harvest_uk_statutes(limit=1000, start_page=1, region="all", search_term=None):
    """
    Taps into the official Legislation.gov.uk API to harvest bulk statute data.
    Allowed regions/types: 
    - ukpga (Public General Acts), asp (Scotland), nia (NI), anaw (Wales)
    - ukla (Local Acts - Councils), uksi (Statutory Instruments)
    - ssi (Scottish SI), wsi (Welsh SI), nisr (NI Statutory Rules)
    """
    base_api_url = f"https://www.legislation.gov.uk/{region}/data.feed"
    params = {"page": start_page}
    if search_term:
        params["title"] = search_term
        
    output_file = f"data/harvested_uk_statutes_{region.replace('/', '_')}.jsonl"
    if search_term:
        output_file = f"data/harvested_uk_statutes_search_{search_term.replace(' ', '_')}.jsonl"
        
    os.makedirs("data", exist_ok=True)
    
    label = f"[{region.upper()}]" if not search_term else f"[SEARCH: {search_term}]"
    print(f"📡 Harvesting {label} (Limit: {limit})...", flush=True)
    
    harvested_count = 0
    current_page = start_page
    
    with open(output_file, "a") as f:
        while harvested_count < limit:
            print(f"🔍 Fetching page {current_page}...")
            params["page"] = current_page
            response = requests.get(base_api_url, params=params)
            
            if response.status_code != 200:
                print(f"❌ Failed to fetch page {current_page}. Status: {response.status_code}")
                break
                
            # Parse Atom Feed (XML)
            root = ET.fromstring(response.content)
            # Find all entries (legislation items)
            entries = root.findall("{http://www.w3.org/2005/Atom}entry")
            
            if not entries:
                print("🏁 Reached end of feed.")
                break
                
            for entry in entries:
                title = entry.find("{http://www.w3.org/2005/Atom}title").text
                summary = entry.find("{http://www.w3.org/2005/Atom}summary")
                summary_text = summary.text if summary is not None else ""
                
                # Get the link to the full XML of the statute
                link = entry.find("{http://www.w3.org/2005/Atom}link[@type='application/akn+xml']")
                akn_link = link.attrib['href'] if link is not None else None
                
                if akn_link:
                    # We save the metadata and the link for Phase 2 deep-harvest
                    record = {
                        "title": title,
                        "summary": summary_text,
                        "source_url": akn_link,
                        "license": "OGL v3.0"
                    }
                    f.write(json.dumps(record) + "\n")
                    harvested_count += 1
                
                if harvested_count >= limit:
                    break
            
            current_page += 1
            time.sleep(1) # Be polite to the API
            
    print(f"✅ Success! Harvested {harvested_count} statute records to {output_file}")

if __name__ == "__main__":
    harvest_uk_statutes(limit=5000) # Start with a chunk of 5,000
