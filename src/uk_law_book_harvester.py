import requests
import json
import os
import time

def harvest_departmental_manuals():
    """
    Harvests 'Internal Manuals' from major UK government departments.
    These are the 'Law Books' of operational regulation.
    """
    departments = [
        {"name": "HMRC", "query": "manuals", "org": "hm-revenue-customs"},
        {"name": "Home Office", "query": "guidance", "org": "home-office"},
        {"name": "DWP", "query": "manuals", "org": "department-for-work-pensions"},
        {"name": "MoJ", "query": "guidance", "org": "ministry-of-justice"},
        {"name": "FCA", "query": "handbook", "org": "financial-conduct-authority"},
    ]
    
    base_api = "https://www.gov.uk/api/search.json"
    os.makedirs("data/law_books", exist_ok=True)
    
    total_harvested = 0
    
    for dept in departments:
        print(f"📖 Harvesting 'Law Books' (Manuals) for {dept['name']}...")
        params = {
            "filter_organisations": dept['org'],
            "filter_content_store_document_type": ["manual", "guidance"],
            "count": 1000,
            "fields": ["title", "link", "description", "public_timestamp"]
        }
        
        try:
            res = requests.get(base_api, params=params)
            if res.status_code == 200:
                results = res.json().get("results", [])
                print(f"✅ Found {len(results)} manuals/guidance for {dept['name']}.")
                
                output_file = f"data/law_books/{dept['name'].lower().replace(' ', '_')}_manuals.jsonl"
                with open(output_file, "w") as f:
                    for item in results:
                        record = {
                            "text": f"Title: {item.get('title')}\n\nDescription: {item.get('description')}\n\nLink: https://www.gov.uk{item.get('link')}",
                            "source": f"GOV.UK/{dept['name']}",
                            "url": f"https://www.gov.uk{item.get('link')}"
                        }
                        f.write(json.dumps(record) + "\n")
                total_harvested += len(results)
            else:
                print(f"⚠️ Error fetching {dept['name']}: {res.status_code}")
        except Exception as e:
            print(f"❌ Exception in {dept['name']}: {e}")
            
    print(f"🏁 Law Book Harvest Finished! Total Records: {total_harvested}")

if __name__ == "__main__":
    harvest_departmental_manuals()
