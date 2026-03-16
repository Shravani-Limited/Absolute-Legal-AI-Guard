import requests
import json
import os
import time
import sys

def log(msg):
    print(msg)
    sys.stdout.flush()

def harvest_judgments():
    """
    Massively harvests judgments from the National Archives 'Find Case Law' via GOV.UK Search API.
    """
    os.makedirs("data/judgments_mass", exist_ok=True)
    base_api = "https://www.gov.uk/api/search.json"
    
    courts = [
        "Supreme Court", "High Court", "Court of Appeal", "Family Court", "Crown Court",
        "Employment Tribunal", "Tax Tribunal"
    ]
    
    total = 0
    for court in courts:
        log(f"🏛️ Harvesting Judgments for {court}...")
        start = 0
        while start < 3000: # Deeper search
            params = {
                "q": f"{court} judgment",
                "count": 100,
                "start": start,
                "fields": ["title", "link", "description", "body"]
            }
            try:
                res = requests.get(base_api, params=params, timeout=15)
                if res.status_code == 200:
                    results = res.json().get("results", [])
                    if not results: break
                    
                    output_file = f"data/judgments_mass/{court.lower().replace(' ', '_')}_{start}.jsonl"
                    with open(output_file, "w") as f:
                        for item in results:
                            record = {
                                "text": f"Court: {court}\nTitle: {item.get('title')}\n\nSummary: {item.get('description')}\n\nBody: {item.get('body', '')}\n\nLink: https://www.gov.uk{item.get('link')}",
                                "source": f"GOV.UK/Judgments/{court}",
                                "url": f"https://www.gov.uk{item.get('link')}"
                            }
                            f.write(json.dumps(record) + "\n")
                            total += 1
                    start += 100
                    time.sleep(0.5)
                else: break
            except: break
            
    log(f"🏁 Mass Judgment Harvest Finished! Total: {total}")

if __name__ == "__main__":
    harvest_judgments()
