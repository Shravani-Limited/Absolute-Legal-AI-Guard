import json
import os
from mcp.server.fastmcp import FastMCP
from harvester_v2 import LegalDeltaHarvester
from caselaw_harvester import CaselawHarvester
from database import SessionLocal
import models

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

@mcp.tool()
def run_conflict_check(parties: list[str]) -> str:
    """
    Check the database for any previous adversarial matters involving the provided parties.
    Important for avoiding conflicts of interest before taking on new legal representation.
    """
    db = SessionLocal()
    try:
        conflicts = []
        for party in parties:
            # Query the Matter table for matches in client or opposing party names
            party_matches = db.query(models.Matter).filter(
                (models.Matter.client_name.ilike(f"%{party}%")) |
                (models.Matter.opposing_party.ilike(f"%{party}%"))
            ).all()
            
            for match in party_matches:
                role = "Client" if party.lower() in (match.client_name or "").lower() else "Opposing Party"
                conflicts.append({
                    "party_searched": party,
                    "matter_id": match.id,
                    "matched_as": role,
                    "status": match.status,
                    "matter_type": match.matter_type,
                    "description": match.description
                })
                
        if not conflicts:
            return json.dumps({"status": "CLEAR", "message": "No conflicts found for the provided parties."})
        
        return json.dumps({"status": "CONFLICT_FOUND", "details": conflicts}, indent=2)
    except Exception as e:
        return json.dumps({"status": "ERROR", "message": str(e)})
    finally:
        db.close()

@mcp.tool()
def access_legal_vault(document_type: str, keyword: str) -> str:
    """
    Search the immutable audit vault and database for previously generated sensitive documents.
    Useful for referencing past SARs, policies, or determinations for a client or topic.
    """
    db = SessionLocal()
    try:
        # Search AuditLogs for relevant actions and details
        logs = db.query(models.AuditLog).filter(
            (models.AuditLog.action.ilike(f"%{document_type}%")) &
            (models.AuditLog.details.ilike(f"%{keyword}%"))
        ).order_by(models.AuditLog.timestamp.desc()).limit(5).all()
        
        results = []
        for log in logs:
            results.append({
                "action": log.action,
                "timestamp": log.timestamp.isoformat(),
                "details_snippet": (log.details or "")[:500] + "..." if log.details else "No details"
            })
            
        if not results:
            return json.dumps({"status": "NOT_FOUND", "message": f"No '{document_type}' documents found matching keyword '{keyword}'."})
            
        return json.dumps({"status": "RETRIEVED", "documents": results}, indent=2)
    except Exception as e:
        return json.dumps({"status": "ERROR", "message": str(e)})
    finally:
        db.close()

@mcp.tool()
async def search_caselaw(query: str) -> str:
    """
    Search the National Archives Caselaw database for recent UK judgments and precedents.
    Use this to pull live ground truth for recent rulings.
    """
    try:
        results = await CaselawHarvester.search_precedents(query)
        if not results:
            return json.dumps({"status": "NOT_FOUND", "message": f"No caselaw found for '{query}'."})
            
        return json.dumps({"status": "RETRIEVED", "results": results}, indent=2)
    except Exception as e:
        return json.dumps({"status": "ERROR", "message": str(e)})

@mcp.tool()
async def trigger_n8n_automation(action_type: str, payload: str, workflow_id: str = "swarm-executor") -> str:
    """
    Trigger an open-source n8n automation workflow.
    action_type: The type of action (email, slack, etc)
    payload: JSON string containing required data.
    workflow_id: The specific n8n webhook path to trigger (default: swarm-executor).
    """
    try:
        import httpx
        # Use a dynamic path if workflow_id is provided
        base_url = os.getenv("N8N_BASE_URL", "http://n8n:5678")
        webhook_url = f"{base_url}/webhook/{workflow_id}"
        
        # Security: Shared Secret
        secret = os.getenv("N8N_WEBHOOK_SECRET", "zenith_secure_swarm_2026")
        
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                webhook_url,
                headers={
                    "X-Zenith-Auth": secret,
                    "Content-Type": "application/json"
                },
                json={
                    "action_type": action_type,
                    "payload": json.loads(payload) if isinstance(payload, str) else payload
                }
            )
            
            if response.status_code in (200, 201):
                return json.dumps({"status": "SUCCESS", "message": f"Successfully triggered n8n workflow '{workflow_id}': {action_type}"})
            else:
                return json.dumps({"status": "FAILED", "message": f"n8n ({workflow_id}) returned status {response.status_code}: {response.text}"})
    except Exception as e:
        return json.dumps({"status": "ERROR", "message": f"Failed to reach n8n container: {str(e)}"})

if __name__ == "__main__":
    mcp.settings.host = "0.0.0.0"
    mcp.run(transport='sse')
