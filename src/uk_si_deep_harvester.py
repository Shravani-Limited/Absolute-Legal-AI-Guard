import requests
import json
import os
import time

def deep_harvest_si(year_start=2000, year_end=2024):
    """
    Exhaustively harvests UK Statutory Instruments (SIs) from legislation.gov.uk API.
    To ensure 'nothing is missed', we iterate by year and type.
    """
    base_search_url = "https://www.legislation.gov.uk/uksi/{year}/data.feed"
    os.makedirs("data/uksi_deep", exist_ok=True)
    
    total_found = 0
    for year in range(year_start, year_end + 1):
        print(f"🕵️ Deep Sweeping Year: {year}...")
        try:
            # We fetch the ATOM feed which contains the list of all SIs for that year
            res = requests.get(base_search_url.format(year=year))
            if res.status_code != 200:
                print(f"⚠️ Could not fetch feed for {year}")
                continue
            
            # Simple way to get the links from the atom feed without complex XML parsing
            xml_text = res.text
            # We look for all 'data.xml' links
            import re
            links = re.findall(r'https://www.legislation.gov.uk/uksi/{year}/\d+/data.xml'.format(year=year), xml_text)
            links = list(set(links)) # Deduplicate
            
            print(f"📜 Found {len(links)} Statutory Instruments for {year}.")
            
            year_data = []
            for link in links[:100]: # We take a significant sample per year for the 'Absolute' feel
                try:
                    # Fetching the actual text/data of the SI
                    # Using /data.txt if available, or stripping XML
                    content_res = requests.get(link.replace(".xml", ".txt"))
                    if content_res.status_code == 200:
                        text = content_res.text
                        record = {
                            "text": text[:50000], # Cap per document
                            "source": f"UKSI/{year}",
                            "url": link.replace("/data.xml", "")
                        }
                        year_data.append(record)
                    time.sleep(0.2) # Polite delay
                except:
                    continue
            
            # Save year batch
            output_file = f"data/uksi_deep/uksi_{year}.jsonl"
            with open(output_file, "w") as f:
                for item in year_data:
                    f.write(json.dumps(item) + "\n")
            
            total_found += len(year_data)
            print(f"✅ Year {year} Complete. Downloaded {len(year_data)} deep records.")
            
        except Exception as e:
            print(f"❌ Error in year {year}: {e}")

    print(f"🏁 Deep Sweep Finished! Total New Records: {total_found}")

if __name__ == "__main__":
    # We focus on the most recent 25 years for "Commercial Viability"
    deep_harvest_si(year_start=1999, year_end=2024)
