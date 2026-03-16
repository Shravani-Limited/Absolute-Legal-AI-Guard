from unsloth import FastLanguageModel
import torch
import os
from datasets import load_dataset
from trl import SFTTrainer
from transformers import TrainingArguments
from unsloth import is_bfloat16_supported

# 1. Configuration - 14B UNSLOTH (OPTIMIZED FOR L40S)
MODEL_ID = "unsloth/Qwen2.5-14B-Instruct-bnb-4bit" 
DATASET_PATH = "data/legal_guard_ultra_master.jsonl"
OUTPUT_DIR = "./legal-ai-guard-14b-ultra-expert"

def train():
    # Memory Safety: Enable expandable segments for L40S
    os.environ["PYTORCH_ALLOC_CONF"] = "expandable_segments:True"
    
    # Access token handling
    hf_token = os.getenv("HF_TOKEN")
    if not hf_token:
        token_path = os.path.expanduser("~/.cache/huggingface/token")
        if os.path.exists(token_path):
            with open(token_path, "r") as f:
                hf_token = f.read().strip()

    print(f"🚀 Loading 14B model with UNSLOTH (STABLE MODE)...")
    torch.cuda.empty_cache()
    
    # 2. Load Model & Tokenizer
    model, tokenizer = FastLanguageModel.from_pretrained(
        model_name = MODEL_ID,
        max_seq_length = 2048, 
        dtype = None, 
        load_in_4bit = True,
        token = hf_token,
    )

    # 3. Add LoRA adapters (Rank 64)
    model = FastLanguageModel.get_peft_model(
        model,
        r = 64, 
        target_modules = ["q_proj", "k_proj", "v_proj", "o_proj",
                         "gate_proj", "up_proj", "down_proj",],
        lora_alpha = 128,
        lora_dropout = 0, 
        bias = "none",
        use_gradient_checkpointing = "unsloth", 
        random_state = 3407,
    )

    # 4. Training Arguments - ULTIMATE STABILITY
    training_args = TrainingArguments(
        per_device_train_batch_size = 1, # Absolute minimum per step
        gradient_accumulation_steps = 16, # Total batch remains 16
        warmup_steps = 20,
        max_steps = -1, 
        num_train_epochs = 1,
        learning_rate = 1e-4,
        fp16 = False, 
        bf16 = True,
        logging_steps = 1,
        optim = "paged_adamw_8bit", # Extra safety margin
        weight_decay = 0.01,
        lr_scheduler_type = "cosine",
        seed = 3407,
        output_dir = OUTPUT_DIR,
        report_to = "none",
        save_steps = 200, 
    )

    # 5. Load Dataset
    print("📂 Loading legal dataset...")
    dataset = load_dataset("json", data_files=DATASET_PATH, split="train")

    def format_chatml(example):
        messages = example["messages"]
        text = tokenizer.apply_chat_template(messages, tokenize=False)
        return {"text": text}

    dataset = dataset.map(format_chatml)

    # 6. Trainer
    trainer = SFTTrainer(
        model = model,
        tokenizer = tokenizer,
        train_dataset = dataset,
        dataset_text_field = "text",
        max_seq_length = 2048,
        dataset_num_proc = 4,
        args = training_args,
    )

    # 7. Start Training
    print("🔥 Starting 14B EXPERT Training Run (Stable Memory Mode)...")
    trainer.train()

    # 8. Save
    model.save_pretrained_merged(OUTPUT_DIR, tokenizer, save_method = "lora")
    print(f"✅ Training Complete. Adapter saved to {OUTPUT_DIR}")

if __name__ == "__main__":
    train()
