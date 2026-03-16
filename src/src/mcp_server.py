import json
import os
from mcp.server.fastmcp import FastMCP
from harvester_v2 import LegalDeltaHarvester

# Initialize FastMCP server
mcp = FastMCP("ZenithLegalTools")

GRAPH_PATH = "data/legal_knowledge_graph.json"

@mcp.tool()
def query_legal_graph(query: str) -> str:
    """
    Search the local UK Legal Knowledge Graph for relevant nodes and amendments.
    """
    if not os.path.exists(GRAPH_PATH):
        return "Legal Knowledge Graph not found."
    
    with open(GRAPH_PATH, "r") as f:
        graph = json.load(f)
    
    relevant_nodes = [
        node for node in graph.get('nodes', [])
        if query.lower() in node.get('label', '').lower() or query.lower() in node.get('id', '').lower()
    ]
    
    if not relevant_nodes:
        return f"No direct graph matches for '{query}'."
    
    return json.dumps(relevant_nodes, indent=2)

@mcp.tool()
def fetch_latest_deltas() -> str:
    """
    Triggers the Delta Harvester to poll legislation.gov.uk for 2026 legal updates.
    """
    harvester = LegalDeltaHarvester()
    content = harvester.fetch_updates()
    if content:
        harvester.parse_updates(content)
        return "Harvester execution complete. Graph updated with 2026 deltas."
    return "Harvester failed to fetch updates."

@mcp.tool()
def get_statute_text(statute_id: str) -> str:
    """
    Placeholder for fetching full statute text. 
    In a real implementation, this would query a local database or legislation.gov API.
    """
    return f"Full text for {statute_id} requested. [Local Database Retrieval Simulation]"

if __name__ == "__main__":
    mcp.run()
