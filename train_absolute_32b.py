import os
import torch
import glob
from datasets import load_dataset, concatenate_datasets
from transformers import (
    AutoModelForCausalLM,
    AutoTokenizer,
    BitsAndBytesConfig,
    TrainingArguments,
    DataCollatorForLanguageModeling,
)
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training
from trl import SFTTrainer

# 1. Configuration - THE ABSOLUTE 32B SESSION
MODEL_ID = "Qwen/Qwen2.5-32B-Instruct"
DATA_DIR = "/home/ubuntu/DeployFlow-Guard/data/"
OUTPUT_DIR = "/home/ubuntu/DeployFlow-Guard/absolute-senior-partner-32b"
MAX_SEQ_LENGTH = 2048

def train():
    print(f"🚀 Initializing Absolute 32B Session (48GB L40S Optimized)...")
    
    # 2. Tokenizer
    tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)
    tokenizer.pad_token = tokenizer.eos_token
    tokenizer.padding_side = "right"

    # 3. Model Loading (4-bit Quantization)
    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_compute_dtype=torch.bfloat16,
        bnb_4bit_use_double_quant=True,
    )

    print(f"📥 Loading Base Model: {MODEL_ID}...")
    model = AutoModelForCausalLM.from_pretrained(
        MODEL_ID,
        quantization_config=bnb_config,
        device_map="auto",
        torch_dtype=torch.bfloat16,
    )
    
    model = prepare_model_for_kbit_training(model)
    model.gradient_checkpointing_enable()

    # 4. LoRA Configuration (Rank 64)
    peft_config = LoraConfig(
        r=64,
        lora_alpha=128,
        target_modules=[
            "q_proj", "k_proj", "v_proj", "o_proj",
            "gate_proj", "up_proj", "down_proj",
        ],
        lora_dropout=0.05,
        bias="none",
        task_type="CAUSAL_LM",
    )
    model = get_peft_model(model, peft_config)
    model.print_trainable_parameters()

    # 5. Dataset Ingestion (365GB Sharded Streaming)
    print(f"📂 Scanning shards in {DATA_DIR}...")
    jsonl_files = glob.glob(os.path.join(DATA_DIR, "*.jsonl"))
    print(f"📊 Found {len(jsonl_files)} shards for ingestion.")

    # Filter out empty files
    valid_files = [f for f in jsonl_files if os.path.getsize(f) > 0]
    
    def format_prompt(example):
        # Handle different schema: either "text" or "messages"
        if "messages" in example:
            text = tokenizer.apply_chat_template(example["messages"], tokenize=False, add_generation_prompt=False)
        else:
            text = example.get("text", "")
        return {"text": text}

    # Use streaming to handle 365GB without RAM explosion
    raw_dataset = load_dataset("json", data_files=valid_files, split="train", streaming=True)
    dataset = raw_dataset.map(format_prompt)

    # 6. Training Arguments
    training_args = TrainingArguments(
        output_dir=OUTPUT_DIR,
        per_device_train_batch_size=1,
        gradient_accumulation_steps=32, # Effective Batch Size 32
        learning_rate=1e-4,
        lr_scheduler_type="cosine",
        warmup_ratio=0.03,
        num_train_epochs=1,
        bf16=True,
        logging_steps=10,
        save_steps=250,
        save_total_limit=2,
        optim="paged_adamw_8bit",
        report_to="none",
        ddp_find_unused_parameters=False,
        max_steps=10000, # Large steps for massive data
    )

    # 7. Trainer
    trainer = SFTTrainer(
        model=model,
        train_dataset=dataset,
        dataset_text_field="text",
        max_seq_length=MAX_SEQ_LENGTH,
        args=training_args,
        packing=True, # Pack multiple small samples for efficiency
    )

    # 8. Start
    print("🔥 Starting ABSOLUTE 32B TRAINING...")
    trainer.train()

    # 9. Final Save
    print(f"✅ Training Complete. Saving to {OUTPUT_DIR}...")
    model.save_pretrained(OUTPUT_DIR)
    tokenizer.save_pretrained(OUTPUT_DIR)

if __name__ == "__main__":
    train()
