#!/bin/bash
# Master Orchestrator for Sovereign Legal Engine v3.0

echo "🔱 Starting Phase 3 Orchestrator..."

# 1. Wait for Harvester (PID check or log completion)
echo "⏳ Waiting for Total UK Harvester to finalize..."
while ps aux | grep -v grep | grep "src/uk_caselaw_harvester.py" > /dev/null; do
    sleep 30
done

echo "✅ Harvester finished. Initiating Consolidation Training..."

# 2. Run Phase 3 Training
/home/ubuntu/DeployFlow-Guard/venv/bin/python3.12 src/phase_3_consolidation.py > phase_3_training.log 2>&1

echo "🏁 Phase 3: Sovereign Master Consolidation Complete."
