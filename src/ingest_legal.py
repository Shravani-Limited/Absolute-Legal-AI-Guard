import requests
import json
import os
import glob
import xml.etree.ElementTree as ET

class LegislationIngestor:
    def __init__(self, base_url="https://www.legislation.gov.uk"):
        self.base_url = base_url
        self.output_dir = "knowledge_base"
        os.makedirs(self.output_dir, exist_ok=True)

    def fetch_legislation(self, title, year, number=None):
        """
        Fetches legislation XML from legislation.gov.uk
        """
        print(f"Fetching: {title}/{year}/{number}...")
        url = f"{self.base_url}/{title}/{year}/{number}/data.xml"
        response = requests.get(url)
        
        if response.status_code == 200:
            filename = f"{self.output_dir}/{title}_{year}_{number}.xml"
            with open(filename, 'wb') as f:
                f.write(response.content)
            print(f"Saved to {filename}")
            return filename
        else:
            print(f"Failed to fetch {url} - Status: {response.status_code}")
            return None

    def parse_xml_to_text(self, xml_file):
        """
        Basic parser to convert legal XML structure to RAG-friendly text chunks
        """
        tree = ET.parse(xml_file)
        root = tree.getroot()
        
        chunks = []
        for section in root.iter():
            if section.tag.endswith('Text'):
                text = section.text
                if text:
                    chunks.append({
                        "source": xml_file,
                        "content": text
                    })
        
        json_output = xml_file.replace('.xml', '.json')
        with open(json_output, 'w') as f:
            json.dump(chunks, f, indent=2)
        print(f"Processed {len(chunks)} fragments into {json_output}")

    def ingest_harvested_jsonl(self, data_dir="data"):
        """
        Ingests all harvested jsonl files and chunks them for vectorization.
        """
        print(f"Scanning {data_dir} for harvested JSONL files...")
        jsonl_files = glob.glob(f"{data_dir}/harvested_uk_*.jsonl")
        
        all_chunks = []
        chunk_size = 500 # words
        
        for file_path in jsonl_files:
            print(f"Processing {os.path.basename(file_path)}...")
            with open(file_path, 'r', encoding='utf-8') as f:
                for line in f:
                    try:
                        record = json.loads(line)
                        text = record.get('content', '') or record.get('summary', '') or record.get('title', '')
                        if not text:
                            continue
                            
                        # Simple word-based chunking
                        words = text.split()
                        for i in range(0, len(words), chunk_size):
                            chunk_text = " ".join(words[i:i + chunk_size])
                            all_chunks.append({
                                "source": record.get("source_url", file_path),
                                "title": record.get("title", "Unknown"),
                                "content": chunk_text
                            })
                    except Exception as e:
                        pass
        
        output_file = f"{self.output_dir}/master_harvested_chunks.json"
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(all_chunks, f, indent=2)
            
        print(f"✅ Successfully created {len(all_chunks)} chunks for Vector DB at {output_file}")
        return output_file

if __name__ == "__main__":
    ingestor = LegislationIngestor()
    # Now defaults to running the massive JSONL ingestion
    ingestor.ingest_harvested_jsonl(data_dir="data")
