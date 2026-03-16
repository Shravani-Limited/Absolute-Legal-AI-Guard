import requests
import json
import os

def harvest_gov_uk(search_query, output_name):
    base_url = "https://www.gov.uk/api/search.json"
    params = {
        "q": search_query,
        "count": 500,
        "fields": "title,link,description"
    }
    os.makedirs("data", exist_ok=True)
    output_file = f"data/harvested_reg_{output_name}.jsonl"
    print(f"📡 Searching GOV.UK for: {search_query}...")
    try:
        res = requests.get(base_url, params=params)
        data = res.json().get("results", [])
        with open(output_file, "w") as f:
            for item in data:
                record = {
                    "text": f"{item.get('title')}\n\n{item.get('description')}",
                    "source": f"GOV.UK/{search_query}",
                    "url": f"https://www.gov.uk{item.get('link')}"
                }
                f.write(json.dumps(record) + "\n")
        print(f"✅ Harvested {len(data)} items.")
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    harvest_gov_uk("HMRC Manual", "hmrc")
    harvest_gov_uk("ICO Guidance", "ico")
    harvest_gov_uk("Regulatory Handbook", "handbooks")
