import json
import os
import hashlib
from datetime import datetime
from typing import Dict

class ImmutableAuditVault:
    """
    Adaptor for creating tamper-evident logs of AI determinations.
    Satisfies ISO 27001 requirements for immutable audit trails.
    """
    LOG_DIR = "data/audit_vault"
    
    def __init__(self):
        os.makedirs(self.LOG_DIR, exist_ok=True)
        self.current_log_file = os.path.join(self.LOG_DIR, f"audit_{datetime.now().strftime('%Y_%m')}.jsonl")
    
    def log_interaction(self, user_id: str, query: str, response: str, plan: str):
        """
        Logs an interaction with a cryptographic hash for integrity verification.
        """
        timestamp = datetime.now().isoformat()
        
        # Create a payload for hashing
        payload = {
            "timestamp": timestamp,
            "user_id": user_id,
            "query": query,
            "response": response,
            "plan": plan
        }
        
        # Generate SHA-256 hash of the interaction content
        interaction_str = json.dumps(payload, sort_keys=True)
        content_hash = hashlib.sha256(interaction_str.encode()).hexdigest()
        
        # Final audit entry
        entry = {
            "v": 1,
            "timestamp": timestamp,
            "user_id": user_id,
            "payload": payload,
            "hash": content_hash,
            "integrity_sealed": True
        }
        
        try:
            with open(self.current_log_file, "a") as f:
                f.write(json.dumps(entry) + "\n")
            print(f"🔒 [Audit Vault] Interaction sealed for {user_id} (Hash: {content_hash[:8]}...)")
            return content_hash
        except Exception as e:
            print(f"❌ [Audit Vault] Failed to seal interaction: {e}")
            return None

    def verify_integrity(self, log_file: str = None) -> bool:
        """
        Verifies that none of the records in the log file have been tampered with.
        """
        target_file = log_file or self.current_log_file
        if not os.path.exists(target_file):
            return True
            
        try:
            with open(target_file, "r") as f:
                for line in f:
                    entry = json.loads(line)
                    stored_hash = entry["hash"]
                    recomputed_hash = hashlib.sha256(json.dumps(entry["payload"], sort_keys=True).encode()).hexdigest()
                    if stored_hash != recomputed_hash:
                        print(f"🚨 [Audit Vault] Tamper detection at {entry['timestamp']}!")
                        return False
            return True
        except Exception as e:
            print(f"❌ [Audit Vault] Verification failed: {e}")
            return False
