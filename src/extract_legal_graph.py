import json
import os
import re

def extract_legal_graph():
    statutes_path = "data/uk_statutes_full_text.jsonl"
    output_path = "data/legal_knowledge_graph.json"
    
    if not os.path.exists(statutes_path):
        print(f"Error: {statutes_path} not found.")
        return

    nodes = []
    edges = []
    seen_statutes = set()

    # Regex patterns for more robust legal references
    patterns = [
        re.compile(r'((?:[A-Z][a-z]+ )+Act \d{4})'), # Standard Acts
        re.compile(r'(Regulation \((?:EU|EC)\) No \d+/\d+)'), # EU Regulations
        re.compile(r'(Directive \((?:EU|EC)\) \d+/\d+)'), # EU Directives
        re.compile(r'(Decision \((?:EU|EC|Euratom)\) \d+/\d+)'), # Decisions
        re.compile(r'(Commission Implementing Regulation \((?:EU|EC)\) \d+/\d+)'), # Implementing Regs
    ]
    
    section_pattern = re.compile(r'(?:Article|Section) (\d+[A-Z\.]?\d*)', re.IGNORECASE)

    print("🕸️ Extracting Legal Knowledge Graph Context...")

    with open(statutes_path, "r") as f:
        for line in f:
            item = json.loads(line)
            title = item['title']
            text = item['full_text']
            
            # Clean title/id for node consistency
            statute_id = re.search(r'\d{4}[/-]\d+', item.get('source_url', ''))
            statute_id = statute_id.group(0).replace('/', '_') if statute_id else title[:50].replace(' ', '_')

            if statute_id not in seen_statutes:
                nodes.append({
                    "id": statute_id,
                    "label": title[:100],
                    "type": "statute"
                })
                seen_statutes.add(statute_id)

            # Extract Inter-Statute References across all patterns
            for pattern in patterns:
                found_refs = pattern.findall(text)
                for ref in list(set(found_refs)):
                    # Avoid self-referencing and redundant labels
                    target_id = ref.replace(' ', '_').replace('(', '').replace(')', '')
                    
                    if target_id not in seen_statutes:
                         nodes.append({"id": target_id, "label": ref, "type": "legal_entity"})
                         seen_statutes.add(target_id)
                    
                    edges.append({
                        "source": statute_id,
                        "target": target_id,
                        "type": "REFERENCES"
                    })

            # Extract Intra-Statute Section References
            found_sections = section_pattern.findall(text)
            for sec in list(set(found_sections)):
                # Prototype: we just log that this statute refers to its own sections
                # In a full GraphRAG, we would create Section nodes
                pass

    graph = {
        "nodes": nodes,
        "edges": edges
    }

    with open(output_path, "w") as f:
        json.dump(graph, f, indent=2)

    print(f"🏁 Knowledge Graph Prototype Complete!")
    print(f"📊 Nodes: {len(nodes)} | Edges: {len(edges)}")
    print(f"📂 Saved to {output_path}")

if __name__ == "__main__":
    extract_legal_graph()
