import json
import os
import requests
import time
from bs4 import BeautifulSoup

def download_full_texts(input_pattern="data/harvested_uk_statutes_*.jsonl", output_file="data/uk_statutes_full_text.jsonl", limit=1000, license_type="OGL v3.0"):
    import glob
    input_files = glob.glob(input_pattern)
    
    if not input_files:
        print(f"❌ Error: No files matching {input_pattern} found.")
        return

    print(f"🚀 Starting Full Text Download from {len(input_files)} sources (Total Goal: {limit})...")
    
    # Track existing downloads
    existing_urls = set()
    if os.path.exists(output_file):
        with open(output_file, "r") as f:
            for line in f:
                try:
                    item = json.loads(line)
                    existing_urls.add(item.get("source_url"))
                except: continue

    count = 0
    with open(output_file, "a") as f_out:
        for input_file in input_files:
            if count >= limit: break
            with open(input_file, "r") as f_in:
                for line in f_in:
                    if count >= limit: break
                    
                    try:
                        data = json.loads(line)
                        if not isinstance(data, dict):
                            continue
                            
                        url = data.get("source_url")
                        if not url:
                            continue
                            
                        if url in existing_urls:
                            continue
                            
                        title = str(data.get('title') or 'Unknown Document')
                        print(f"📥 Fetching: {title[:50]}...")
                        
                        # AKN XML format is very structured
                        response = requests.get(url, timeout=10)
                        if response.status_code == 200:
                            soup = BeautifulSoup(response.content, "xml")
                            if soup:
                                # Extract text from the Akoma Ntoso body
                                text_content = soup.get_text(separator=" ", strip=True)
                                
                                if text_content and len(text_content) > 500:
                                    record = {
                                        "title": str(data.get("title") or url),
                                        "full_text": text_content,
                                        "source_url": url,
                                        "license": license_type
                                    }
                                    f_out.write(json.dumps(record) + "\n")
                                    count += 1
                                    print(f"✅ Saved ({len(text_content)} chars)")
                                else:
                                    print(f"⚠️  Text too short or empty, skipping.")
                            else:
                                print(f"⚠️  Could not parse XML for {url}")
                        else:
                            print(f"❌ Failed ({response.status_code})")
                            
                    except Exception as e:
                        import traceback
                        print(f"❌ Error fetching {url}: {e}")
                        traceback.print_exc()
                    
                    # Rate limiting
                    time.sleep(0.5)

    print(f"🏁 DONE! Downloaded {count} full texts.")

if __name__ == "__main__":
    download_full_texts(limit=1000)
