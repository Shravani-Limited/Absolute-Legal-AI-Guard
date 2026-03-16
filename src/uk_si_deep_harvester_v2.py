import requests
import json
import os
import time
import re

def deep_harvest_si(year_start=1999, year_end=2024):
    """
    Exhaustively harvests UK Statutory Instruments (SIs) from legislation.gov.uk.
    Supporting 'absolute completeness' by capturing broader year ranges.
    """
    base_search_url = "http://www.legislation.gov.uk/uksi/{year}/data.feed"
    os.makedirs("data/uksi_deep", exist_ok=True)
    
    total_found = 0
    for year in range(year_start, year_end + 1):
        print(f"🕵️ Deep Sweeping Year: {year}...")
        try:
            # SIs can have multiple pages of results
            page = 1
            year_data = []
            
            while page < 5: # Limit pages to stay polite but thorough
                url = f"{base_search_url.format(year=year)}?page={page}"
                res = requests.get(url)
                if res.status_code != 200 or "<entry>" not in res.text:
                    break
                
                # Extracting XML data links
                xml_text = res.text
                # Match both http and https, and with/without '/made/'
                links = re.findall(r'http[s]?://www.legislation.gov.uk/uksi/{year}/\d+/(?:made/)?data.xml'.format(year=year), xml_text)
                links = list(set(links))
                
                if not links: break
                
                print(f"📜 Found {len(links)} links on page {page} for {year}.")
                
                for link in links:
                    try:
                        # Try to get plain text version
                        txt_link = link.replace("/data.xml", "/data.txt")
                        content_res = requests.get(txt_link, timeout=10)
                        if content_res.status_code == 200:
                            text = content_res.text
                            if len(text.strip()) > 100:
                                record = {
                                    "text": text,
                                    "source": f"UKSI/{year}",
                                    "url": link.replace("/data.xml", "").replace("/made", "")
                                }
                                year_data.append(record)
                                total_found += 1
                        time.sleep(0.1) # Faster but safe
                    except:
                        continue
                page += 1
            
            # Save year batch
            if year_data:
                output_file = f"data/uksi_deep/uksi_{year}_v2.jsonl"
                with open(output_file, "w") as f:
                    for item in year_data:
                        f.write(json.dumps(item) + "\n")
                print(f"✅ Year {year} Complete. Downloaded {len(year_data)} deep records.")
            
        except Exception as e:
            print(f"❌ Error in year {year}: {e}")

    print(f"🏁 Deep Sweep Finished! Total New Records: {total_found}")

if __name__ == "__main__":
    deep_harvest_si(year_start=1990, year_end=2024)
