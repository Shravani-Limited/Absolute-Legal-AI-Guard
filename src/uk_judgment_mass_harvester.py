import requests
import json
import os
import time

def harvest_judgments():
    """
    Massively harvests judgments from the National Archives 'Find Case Law' via GOV.UK Search API.
    Attempts to bypass individual rate limits by using search offsets.
    """
    os.makedirs("data/judgments_mass", exist_ok=True)
    base_api = "https://www.gov.uk/api/search.json"
    
    # We search by court category
    courts = [
        "Supreme Court", "High Court", "Court of Appeal", "Family Court", "Crown Court"
    ]
    
    total = 0
    for court in courts:
        print(f"🏛️ Harvesting Judgments for {court}...")
        start = 0
        while start < 2000: # Deep search
            params = {
                "q": f"{court} judgment",
                "count": 100,
                "start": start,
                "fields": ["title", "link", "description"]
            }
            try:
                res = requests.get(base_api, params=params)
                if res.status_code == 200:
                    results = res.json().get("results", [])
                    if not results: break
                    
                    output_file = f"data/judgments_mass/{court.lower().replace(' ', '_')}_{start}.jsonl"
                    with open(output_file, "w") as f:
                        for item in results:
                            record = {
                                "text": f"Court: {court}\nTitle: {item.get('title')}\n\nSummary: {item.get('description')}\n\nLink: https://www.gov.uk{item.get('link')}",
                                "source": f"GOV.UK/Judgments/{court}",
                                "url": f"https://www.gov.uk{item.get('link')}"
                            }
                            f.write(json.dumps(record) + "\n")
                            total += 1
                    start += 100
                    time.sleep(1)
                else: break
            except: break
            
    print(f"🏁 Mass Judgment Harvest Finished! Total: {total}")

if __name__ == "__main__":
    harvest_judgments()
