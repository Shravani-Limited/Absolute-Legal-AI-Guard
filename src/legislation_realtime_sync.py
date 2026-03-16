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

def fetch_daily_new(date_str):
    """
    Fetches the newest legislation links for a specific date (e.g., 2026-03-13).
    """
    url = f"https://www.legislation.gov.uk/new/{date_str}/data.feed"
    log(f"🔍 Auditing Real-time Feed for {date_str}...")
    try:
        headers = {"User-Agent": "Mozilla/5.0"}
        res = requests.get(url, headers=headers, timeout=20)
        if res.status_code == 200:
            # Matches any "/jurisdiction/year/num/made"
            pattern = r'/([a-z]+)/(\d+)/(\d+)/made'
            links = re.findall(pattern, res.text)
            return list(set(links)) # Returns list of (jurisdiction, year, num)
    except Exception as e:
        log(f"⚠️ Feed error: {e}")
    return []

def download_specific(jur, year, num, output_dir):
    try:
        url = f"https://www.legislation.gov.uk/{jur}/{year}/{num}/made/data.akn"
        headers = {"User-Agent": "Mozilla/5.0"}
        res = requests.get(url, headers=headers, timeout=15)
        if res.status_code == 200:
            filename = f"{output_dir}/NEW_{jur}_{year}_{num}.json"
            record = {
                "text": res.text,
                "year": year,
                "number": num,
                "jurisdiction": jur,
                "source": f"REALTIME/{jur.upper()}/{year}/{num}",
                "url": f"https://www.legislation.gov.uk/{jur}/{year}/{num}/made"
            }
            with open(filename, "w") as f:
                f.write(json.dumps(record))
            return True
    except:
        pass
    return False

def sync_realtime():
    base_dir = "data/realtime_updates"
    os.makedirs(base_dir, exist_ok=True)
    
    # Target range: March 13 to March 16
    dates = ["2026-03-13", "2026-03-14", "2026-03-15", "2026-03-16"]
    
    total = 0
    for d in dates:
        new_items = fetch_daily_new(d)
        if new_items:
            log(f"🔥 Found {len(new_items)} NEW items for {d}")
            for item in new_items:
                if download_specific(item[0], item[1], item[2], base_dir):
                    total += 1
        time.sleep(1)
    
    log(f"🏁 Real-time Sync Complete! {total} newest items captured.")

if __name__ == "__main__":
    sync_realtime()
