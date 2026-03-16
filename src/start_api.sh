#!/bin/bash
cd /home/ubuntu/DeployFlow-Guard
export HF_TOKEN=[REDACTED_HF_TOKEN]
export PYTHONPATH=/home/ubuntu/DeployFlow-Guard/src
source venv/bin/activate
nohup python3 src/api_server.py > api_swarm.log 2>&1 &
echo $! > api_server.pid
echo "🚀 API Swarm started with PID $!"
