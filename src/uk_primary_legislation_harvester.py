import requests
import json
import os
import time
import re
from concurrent.futures import ThreadPoolExecutor

def fetch_act_page(year, page):
    """Fetch Primary Legislation (Acts) links."""
    url = f"https://www.legislation.gov.uk/ukpga/{year}/data.feed?page={page}"
    try:
        headers = {"User-Agent": "Mozilla/5.0"}
        res = requests.get(url, headers=headers, timeout=20)
        if res.status_code == 200:
            links = re.findall(r'https://www.legislation.gov.uk/id/ukpga/{year}/\d+'.format(year=year), res.text)
            data_links = [l.replace("/id/", "/") + "/data.xml" for l in links]
            return list(set(data_links))
        elif res.status_code == 429:
            time.sleep(60)
    except:
        pass
    return []

def download_act_text(link, output_dir):
    try:
        txt_link = link.replace("/data.xml", "/data.txt")
        headers = {"User-Agent": "Mozilla/5.0"}
        res = requests.get(txt_link, headers=headers, timeout=15)
        if res.status_code == 200 and len(res.text.strip()) > 100:
            match = re.search(r'/ukpga/(\d+)/(\d+)/', link)
            if match:
                year, num = match.groups()
                filename = f"{output_dir}/ukpga_{year}_{num}.json"
                record = {
                    "text": res.text,
                    "source": f"UKPGA/{year}/{num}",
                    "url": link.replace("/data.xml", "")
                }
                with open(filename, "w") as f:
                    f.write(json.dumps(record))
                return True
    except:
        pass
    return False

def primary_harvest():
    base_dir = "data/uk_primary_ultimate"
    os.makedirs(base_dir, exist_ok=True)
    # Primary legislation from 1900 to 2024 (most relevant for modern practice)
    years = range(1900, 2025)
    total_downloaded = 0
    for year in years:
        print(f"🏛️ Processing Primary Acts Year: {year}...")
        all_links = []
        for p in range(1, 10): 
            links = fetch_act_page(year, p)
            if not links: break
            all_links.extend(links)
            time.sleep(2)
        all_links = list(set(all_links))
        with ThreadPoolExecutor(max_workers=3) as t_executor:
            results = [t_executor.submit(download_act_text, link, base_dir) for link in all_links]
            for r in results:
                if r.result(): total_downloaded += 1
        print(f"✅ Year {year} complete. Total Primary: {total_downloaded}")
        time.sleep(5)

if __name__ == "__main__":
    primary_harvest()
