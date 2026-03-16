import requests
import json
import os
import time
import re
import sys
from concurrent.futures import ThreadPoolExecutor

def log(msg):
    print(msg)
    sys.stdout.flush()

def fetch_links(jurisdiction, year, page):
    """
    Fetches links for a specific jurisdiction and year.
    jurisdiction: uksi, ssi, wsi, nisr, eusi, ukpga, asp, asc, nia
    """
    url = f"https://www.legislation.gov.uk/{jurisdiction}/{year}/data.feed?page={page}"
    log(f"🔍 Searching {jurisdiction.upper()} {year} Page {page}...")
    try:
        headers = {"User-Agent": "Mozilla/5.0"}
        res = requests.get(url, headers=headers, timeout=20)
        if res.status_code == 200:
            pattern = r'/{jurisdiction}/{year}/(\d+)/made'.format(jurisdiction=jurisdiction, year=year)
            links = re.findall(pattern, res.text)
            return list(set(links))
        elif res.status_code == 429:
            log(f"🚫 Rate limited. Waiting 60s.")
            time.sleep(60)
    except Exception as e:
        log(f"⚠️ Error fetching {jurisdiction} {year}: {e}")
    return []

def download_content(jurisdiction, num, year, output_dir):
    try:
        url = f"https://www.legislation.gov.uk/{jurisdiction}/{year}/{num}/made/data.akn"
        headers = {"User-Agent": "Mozilla/5.0"}
        for attempt in range(2):
            res = requests.get(url, headers=headers, timeout=15)
            if res.status_code == 200 and len(res.text.strip()) > 500:
                filename = f"{output_dir}/{jurisdiction}_{year}_{num}.json"
                record = {
                    "text": res.text,
                    "year": year,
                    "number": num,
                    "jurisdiction": jurisdiction,
                    "source": f"{jurisdiction.upper()}/{year}/{num}/AKN",
                    "url": f"https://www.legislation.gov.uk/{jurisdiction}/{year}/{num}/made"
                }
                with open(filename, "w") as f:
                    f.write(json.dumps(record))
                return True
            time.sleep(1)
    except:
        pass
    return False

def mass_jurisdiction_harvest():
    base_dir = "data/devolution_ultimate"
    os.makedirs(base_dir, exist_ok=True)
    
    # Jurisdiction mapping
    jurisdictions = {
        "ssi": range(1999, 2025), # Scotland from 1999
        "wsi": range(1999, 2025), # Wales from 1999
        "nisr": range(1922, 2025), # NI from 1922/1991
        "eusi": range(2010, 2021), # EU SIs (Pre-Brexit)
        "asp": range(1999, 2025), # Scottish Acts
        "asc": range(2012, 2025), # Welsh Acts
        "nia": range(1999, 2025)  # NI Acts
    }
    
    total_downloaded = 0
    for jur, years in jurisdictions.items():
        log(f"🌐 STARTING JURISDICTION: {jur.upper()}")
        for year in list(years)[::-1]: # Start from newest
            nums = []
            for p in range(1, 15):
                found = fetch_links(jur, year, p)
                if not found: break
                nums.extend(found)
                time.sleep(0.3)
            
            nums = list(set(nums))
            if not nums: continue
            
            log(f"🔗 Found {len(nums)} items for {jur.upper()} {year}")
            with ThreadPoolExecutor(max_workers=5) as t_executor:
                results = [t_executor.submit(download_content, jur, num, year, base_dir) for num in nums]
                for r in results:
                    if r.result():
                        total_downloaded += 1
                        if total_downloaded % 50 == 0: log(f"✅ Jurisdiction Progress: {total_downloaded} downloaded.")
            time.sleep(1)
    
    log(f"🏁 Mass Jurisdiction Harvest Complete! Total: {total_downloaded}")

if __name__ == "__main__":
    mass_jurisdiction_harvest()
