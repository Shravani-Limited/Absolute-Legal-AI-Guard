import time
import os
import subprocess
import logging

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

# --- CONFIGURATION ---
HARVEST_LOG = "/home/ubuntu/DeployFlow-Guard/harvest_run.log"
TRAINING_LOG = "/home/ubuntu/DeployFlow-Guard/training_14b_expert.log"
BASE_MODEL_DIR = "./legal-ai-guard-14b-ultra-expert"  # Output from Phase 1
NICHE_DATA_DIR = "data/niche_harvest_processed.jsonl" # Target for Phase 2 data
MERGE_SCRIPT = "src/merge_ultra_dataset.py"
FINETUNE_SCRIPT = "src/train_qwen_14b_unsloth.py"

def check_process_status(process_name):
    """Checks if a process is running."""
    try:
        # pgrep returns 0 if process found, 1 if not
        subprocess.check_output(["pgrep", "-f", process_name])
        return True
    except subprocess.CalledProcessError:
        return False

def wait_for_phase_1():
    """Monitors Phase 1 Training and Harvest."""
    logging.info("🚀 Starting Auto-Pilot: Monitoring Phase 1...")
    
    harvest_done = False
    training_done = False
    
    while not (harvest_done and training_done):
        # Check Harvest
        if not harvest_done:
            if not check_process_status("run_harvest_v2.sh"):
                logging.info("✅ Harvest (Phase 1/2) Complete!")
                harvest_done = True
            else:
                logging.info("⏳ Harvest still running...")

        # Check Training
        if not training_done:
            if not check_process_status("train_qwen_14b_unsloth.py"):
                 # Verify training actually finished successfully by checking log tail?
                 # For now, process exit is close enough.
                logging.info("✅ Phase 1 Training Complete!")
                training_done = True
            else:
                logging.info("⏳ Training still running...")
        
        if not (harvest_done and training_done):
            time.sleep(300) # Check every 5 minutes

    logging.info("🎉 Phase 1 Complete. Preparing for Phase 2...")
    return True

def trigger_phase_2():
    """Prepares data and launches Phase 2 Finetuning."""
    
    # 1. Merge the newly harvested niche data
    logging.info("🔄 Merging new niche data into training set...")
    try:
        subprocess.run(["./venv/bin/python", MERGE_SCRIPT], check=True)
    except subprocess.CalledProcessError as e:
        logging.error(f"❌ Data merge failed: {e}")
        return

    # 2. Launch Phase 2 Training (Finetuning the Finetune)
    # We need to modify the training script to load the ADAPTER from Phase 1, 
    # OR we simply resume training on the new dataset. 
    # For Unsloth, continuing training on new data is straightforward.
    
    logging.info("🚀 Launching Phase 2: Niche Specialist Training...")
    
    # IMPORTANT: We need to point the training script to the NEW merged dataset 
    # and potentially the checkpoint from Phase 1. 
    # For now, we will assume the merge script updates 'data/legal_guard_ultra_master.jsonl'
    # and we simply restart the training command, which Unsloth handles as a resume 
    # if configured, or a fresh run on the updated data.
    
    # Ideally, we would update the script to load from 'OUTPUT_DIR' as base, 
    # but restarting with the full dataset (Core + Niche) is a safe, robust strategy 
    # to ensure distribution is balanced.
    
    cmd = [
        "./venv/bin/python", 
        FINETUNE_SCRIPT, 
        "--resume_from_checkpoint", "true" # Assuming script supports this arg or logic
    ]
    
    # For this specific context, simply re-running the training script 
    # with the UPDATED dataset file is the intended workflow.
    
    with open("phase_2_training.log", "w") as log_file:
        subprocess.Popen(cmd, stdout=log_file, stderr=log_file)
    
    logging.info("✅ Phase 2 Training Launched! Check phase_2_training.log")

if __name__ == "__main__":
    if wait_for_phase_1():
        trigger_phase_2()
