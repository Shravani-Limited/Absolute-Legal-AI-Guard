import requests
import json
import os
import time

def harvest_all_gov_manuals():
    """
    Exhaustively harvests all 'Manual' type documents from GOV.UK.
    Manuals are the most detailed operational 'law books' available.
    """
    base_api = "https://www.gov.uk/api/search.json"
    os.makedirs("data/gigant_manuals", exist_ok=True)
    
    # We iterate by department or just search globally for 'manual'
    start = 0
    count = 1000
    total_found = 0
    
    while start < 10000: # GOV.UK search limit is usually around 10k
        print(f"🕵️ Searching GOV.UK Manuals (Start: {start})...")
        params = {
            "filter_content_store_document_type": "manual",
            "count": count,
            "start": start,
            "fields": ["title", "link", "description", "organisations"]
        }
        try:
            res = requests.get(base_api, params=params)
            if res.status_code == 200:
                results = res.json().get("results", [])
                if not results: break
                
                print(f"✅ Found {len(results)} manuals.")
                
                output_file = f"data/gigant_manuals/manuals_batch_{start}.jsonl"
                with open(output_file, "w") as f:
                    for item in results:
                        orgs = [o.get("title") for o in item.get("organisations", [])] if item.get("organisations") else ["Unknown"]
                        record = {
                            "text": f"Manual Title: {item.get('title')}\nDepartment: {', '.join(orgs)}\n\nDescription: {item.get('description')}\n\nLink: https://www.gov.uk{item.get('link')}",
                            "source": f"GOV.UK Manuals",
                            "url": f"https://www.gov.uk{item.get('link')}"
                        }
                        f.write(json.dumps(record) + "\n")
                total_found += len(results)
                start += count
                time.sleep(1)
            else:
                print(f"⚠️ Error: {res.status_code}")
                break
        except Exception as e:
            print(f"❌ Exception: {e}")
            break
            
    print(f"🏁 Gigant Manual Harvest Finished! Total: {total_found}")

if __name__ == "__main__":
    harvest_all_gov_manuals()
