#!/bin/bash
# launch_harvesters_v11.sh
export DEBIAN_FRONTEND=noninteractive
cd /home/ubuntu/DeployFlow-Guard
source venv_train/bin/activate

# Ensure directories exist
mkdir -p data/uksi_ultimate
mkdir -p data/uk_primary_ultimate
mkdir -p data/judgments_mass
mkdir -p data/gigant_manuals

# Kill any existing ones
pkill -f uk_ultimate_si_harvester.py
pkill -f uk_primary_legislation_harvester.py
pkill -f uk_judgment_mass_harvester.py
pkill -f uk_gigant_manual_harvester.py

# Launch new ones
nohup python3 src/uk_ultimate_si_harvester.py > uksi_v11.log 2>&1 &
nohup python3 src/uk_primary_legislation_harvester.py > ukpga_v11.log 2>&1 &
nohup python3 src/uk_judgment_mass_harvester.py > judgments_v11.log 2>&1 &
nohup python3 src/uk_gigant_manual_harvester.py > gigant_manuals_v11.log 2>&1 &

echo "🚀 Harvesters launched v11 successfully."
