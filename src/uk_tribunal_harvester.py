import requests
import json
import os
import time

def harvest_tribunals():
    """
    Harvests decisions from UK Tribunals (Employment, Tax, etc.) via GOV.UK
    """
    tribunals = [
        {"name": "Employment Tribunal", "query": "employment tribunal decision"},
        {"name": "Tax Tribunal", "query": "tax tribunal decision"},
        {"name": "Upper Tribunal", "query": "upper tribunal decision"},
    ]
    
    base_api = "https://www.gov.uk/api/search.json"
    os.makedirs("data/tribunals", exist_ok=True)
    
    total = 0
    for tri in tribunals:
        print(f"⚖️ Harvesting {tri['name']}...")
        params = {
            "q": tri['query'],
            "count": 1500, # Maximize results
            "fields": ["title", "link", "description"]
        }
        try:
            res = requests.get(base_api, params=params)
            if res.status_code == 200:
                results = res.json().get("results", [])
                print(f"✅ Found {len(results)} items for {tri['name']}.")
                output_file = f"data/tribunals/{tri['name'].lower().replace(' ', '_')}.jsonl"
                with open(output_file, "w") as f:
                    for item in results:
                        record = {
                            "text": f"Tribunal: {tri['name']}\nTitle: {item.get('title')}\n\nSummary: {item.get('description')}",
                            "source": tri['name'],
                            "url": f"https://www.gov.uk{item.get('link')}"
                        }
                        f.write(json.dumps(record) + "\n")
                total += len(results)
            time.sleep(1)
        except Exception as e:
            print(f"❌ Error in {tri['name']}: {e}")
            
    print(f"🏁 Tribunal Harvest Finished! Total: {total}")

if __name__ == "__main__":
    harvest_tribunals()
