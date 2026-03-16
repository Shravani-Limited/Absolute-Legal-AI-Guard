import torch
import os
from datasets import load_dataset
from transformers import (
    AutoModelForCausalLM,
    AutoTokenizer,
    BitsAndBytesConfig,
    TrainingArguments
)
from peft import LoraConfig, prepare_model_for_kbit_training, get_peft_model
from trl import SFTTrainer, SFTConfig

# 1. Configuration
MODEL_ID = "Qwen/Qwen2.5-14B-Instruct"  # Optimized for 44GB GPU
DATASET_PATH = "data/legal_guard_ultra_master.jsonl"
OUTPUT_DIR = "./legal-ai-guard-ultra-master"

# Access token handling
HF_TOKEN = os.getenv("HF_TOKEN")
if not HF_TOKEN:
    token_path = os.path.expanduser("~/.cache/huggingface/token")
    if os.path.exists(token_path):
        with open(token_path, "r") as f:
            HF_TOKEN = f.read().strip()

def train():
    # 2. Quantization Config (Crucial for 32B on 44GB)
    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_compute_dtype=torch.bfloat16,
        bnb_4bit_use_double_quant=True,
    )

    # 3. Load Model & Tokenizer (14B fits comfortably in 44GB)
    print(f"Loading model: {MODEL_ID} (PID: {os.getpid()})...")
    torch.cuda.empty_cache()
    
    model = AutoModelForCausalLM.from_pretrained(
        MODEL_ID,
        quantization_config=bnb_config,
        device_map="auto",
        trust_remote_code=True,
        cache_dir="./models",
        token=HF_TOKEN,
        low_cpu_mem_usage=True,
        torch_dtype=torch.bfloat16
    )
    model = prepare_model_for_kbit_training(model)

    tokenizer = AutoTokenizer.from_pretrained(MODEL_ID, trust_remote_code=True, token=HF_TOKEN)
    tokenizer.pad_token = tokenizer.eos_token

    # 4. LoRA Config - Upped to rank 64 for Maximum Strength
    peft_config = LoraConfig(
        r=64,
        lora_alpha=128,
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
        lora_dropout=0.05,
        bias="none",
        task_type="CAUSAL_LM"
    )

    # 5. Training Arguments - Hardened for L40S High-Performance
    training_args = SFTConfig(
        output_dir=OUTPUT_DIR,
        dataset_text_field="text",
        per_device_train_batch_size=4, # Increased to saturate L40S GPU
        gradient_accumulation_steps=2, # Total effective batch remains 8
        learning_rate=1e-4, # Optimized for larger dataset
        logging_steps=10, # Less frequent for long run
        num_train_epochs=1,
        save_steps=500, # Large volume, save checkpoints less frequently
        fp16=not torch.cuda.is_bf16_supported(),
        bf16=torch.cuda.is_bf16_supported(),
        optim="paged_adamw_8bit",
        remove_unused_columns=False,
        gradient_checkpointing=True,
    )

    # 6. Load Dataset
    print("Loading dataset...")
    dataset = load_dataset("json", data_files=DATASET_PATH, split="train")

    # Helper to format ChatML for SFTTrainer with truncation
    def format_chatml(example):
        messages = example["messages"]
        # Convert to string format and tokenize with truncation
        text = tokenizer.apply_chat_template(messages, tokenize=False)
        # Tokenize and truncate to max length
        tokenized = tokenizer(text, truncation=True, max_length=512, padding=False)
        return {"text": text, "input_ids": tokenized["input_ids"]}

    dataset = dataset.map(format_chatml)

    # 7. Trainer
    trainer = SFTTrainer(
        model=model,
        args=training_args,
        train_dataset=dataset,
        peft_config=peft_config,
        processing_class=tokenizer,
    )

    # 8. Start Training
    print("Starting training...")
    trainer.train()

    # 9. Save
    trainer.save_model(OUTPUT_DIR)
    print(f"Model saved to {OUTPUT_DIR}")

if __name__ == "__main__":
    train()
