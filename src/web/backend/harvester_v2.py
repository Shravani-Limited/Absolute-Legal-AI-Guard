import requests
import xml.etree.ElementTree as ET
import json
import os
import re
from datetime import datetime

class LegalDeltaHarvester:
    """
    Automated Delta Harvester v2.0
    Polls Legislation.gov.uk for 2026 amendments and statutory updates.
    """
    FEED_URL = "https://www.legislation.gov.uk/new/data.atom"
    GRAPH_PATH = "data/legal_knowledge_graph.json"

    def __init__(self):
        print(f"📡 Initializing Delta Harvester at {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        if os.path.exists(self.GRAPH_PATH):
            with open(self.GRAPH_PATH, "r") as f:
                self.graph = json.load(f)
        else:
            self.graph = {"nodes": [], "edges": []}

    def fetch_updates(self):
        print(f"🌐 Polling {self.FEED_URL} for 2026 updates...")
        try:
            response = requests.get(self.FEED_URL, timeout=10)
            response.raise_for_status()
            return response.content
        except Exception as e:
            print(f"❌ Harvester Error: {e}")
            return None

    def parse_updates(self, xml_content):
        root = ET.fromstring(xml_content)
        namespace = {'atom': 'http://www.w3.org/2005/Atom'}
        
        updates_found = 0
        for entry in root.findall('atom:entry', namespace):
            title = entry.find('atom:title', namespace).text
            link = entry.find('atom:link', namespace).get('href')
            updated = entry.find('atom:updated', namespace).text

            # Filter for 2026 relevance or specific legal keywords
            if "2026" in title or "Amendment" in title or "Data Protection" in title:
                print(f"✨ Found Relevant Update: {title}")
                self._update_graph(title, link)
                updates_found += 1
        
        if updates_found > 0:
            self._save_graph()
            print(f"✅ Graph Sync Complete. {updates_found} nodes updated.")
        else:
            print("💤 No new relevant legal deltas found.")

    def _update_graph(self, title, link):
        node_id = title.replace(" ", "_").replace("/", "_").lower()[:50]
        # Check if node already exists
        if not any(n['id'] == node_id for n in self.graph['nodes']):
            self.graph['nodes'].append({
                "id": node_id,
                "label": title,
                "type": "amendment",
                "source_url": link,
                "harvest_date": datetime.now().isoformat()
            })

    def _save_graph(self):
        with open(self.GRAPH_PATH, "w") as f:
            json.dump(self.graph, f, indent=4)

if __name__ == "__main__":
    harvester = LegalDeltaHarvester()
    content = harvester.fetch_updates()
    if content:
        harvester.parse_updates(content)
