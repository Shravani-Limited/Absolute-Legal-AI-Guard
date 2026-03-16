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

def fetch_links(year, page):
    url = f"http://www.legislation.gov.uk/uksi/{year}/data.feed?page={page}"
    log(f"🔍 Searching {year} Page {page}...")
    try:
        headers = {"User-Agent": "Mozilla/5.0"}
        res = requests.get(url, headers=headers, timeout=20)
        if res.status_code == 200:
            # Flexible regex to find the numeric SI IDs within the year
            pattern = r'http[s]?://www.legislation.gov.uk/id/uksi/{year}/(\d+)'.format(year=year)
            links = re.findall(pattern, res.text)
            return list(set(links))
        elif res.status_code == 429:
            log(f"🚫 Rate limited. Waiting 60s.")
            time.sleep(60)
    except Exception as e:
        log(f"⚠️ Error fetching {year}: {e}")
    return []

def download_content(num, year, output_dir):
    try:
        url = f"https://www.legislation.gov.uk/uksi/{year}/{num}/made/data.akn"
        headers = {"User-Agent": "Mozilla/5.0"}
        for attempt in range(2):
            res = requests.get(url, headers=headers, timeout=15)
            if res.status_code == 200 and len(res.text.strip()) > 500:
                filename = f"{output_dir}/uksi_{year}_{num}.json"
                record = {
                    "text": res.text,
                    "year": year,
                    "number": num,
                    "source": f"UKSI/{year}/{num}/AKN",
                    "url": f"https://www.legislation.gov.uk/uksi/{year}/{num}/made"
                }
                with open(filename, "w") as f:
                    f.write(json.dumps(record))
                return True
            time.sleep(1)
    except:
        pass
    return False

def ultimate_harvest():
    base_dir = "data/uksi_ultimate"
    os.makedirs(base_dir, exist_ok=True)
    years = range(2000, 2025)
    total_downloaded = 0
    for year in years:
        log(f"🚀 STARTING YEAR {year}")
        nums = []
        for p in range(1, 15): 
            found = fetch_links(year, p)
            if not found: break
            nums.extend(found)
            time.sleep(0.5)
        nums = list(set(nums))
        log(f"🔗 Found {len(nums)} SIs for {year}")
        with ThreadPoolExecutor(max_workers=3) as t_executor: 
            results = [t_executor.submit(download_content, num, year, base_dir) for num in nums]
            for r in results:
                if r.result(): 
                    total_downloaded += 1
                    if total_downloaded % 10 == 0: log(f"✅ Progress: {total_downloaded} downloaded.")
        log(f"🏁 Year {year} complete.")
        time.sleep(2)

if __name__ == "__main__":
    ultimate_harvest()
