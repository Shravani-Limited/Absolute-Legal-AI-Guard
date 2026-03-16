import torch
import os
import json
from datasets import load_dataset
from transformers import (
    AutoModelForCausalLM,
    AutoProcessor,
    AutoTokenizer,
    BitsAndBytesConfig,
)
from peft import LoraConfig, prepare_model_for_kbit_training, get_peft_model
from trl import SFTTrainer, SFTConfig

# 1. Flexible Configuration
MODEL_ID = os.getenv("MODEL_ID", "./legal-ai-guard-9b-zenith-expert")
DATASET_PATH = os.getenv("DATASET_PATH", "data/legal_guard_ultra_master.jsonl")
OUTPUT_DIR = os.getenv("OUTPUT_DIR", "./legal-ai-guard-ultra-master-v3")
LOAD_IN_4BIT = os.getenv("LOAD_IN_4BIT", "false").lower() == "true"

def get_model_loader(model_path):
    config_path = os.path.join(model_path, "config.json")
    if not os.path.exists(config_path):
        return AutoModelForCausalLM, AutoTokenizer
    
    with open(config_path, "r") as f:
        config = json.load(f)
    
    model_type = config.get("model_type", "").lower()
    if "vl" in model_type or "vision" in model_type or "multimodal" in model_type:
        print(f"🔍 Multimodal architecture detected: {model_type}")
        try:
            from transformers import Qwen2VLForConditionalGeneration
            return Qwen2VLForConditionalGeneration, AutoProcessor
        except ImportError:
            from transformers import AutoModelForVision2Seq
            return AutoModelForVision2Seq, AutoProcessor
    
    return AutoModelForCausalLM, AutoTokenizer

def train():
    bnb_config = None
    if LOAD_IN_4BIT:
        print("⚙️ Loading in 4-bit Quantization Mode")
        bnb_config = BitsAndBytesConfig(
            load_in_4bit=True,
            bnb_4bit_quant_type="nf4",
            bnb_4bit_compute_dtype=torch.bfloat16,
            bnb_4bit_use_double_quant=True,
        )

    LoaderClass, ProcessorClass = get_model_loader(MODEL_ID)
    
    model = LoaderClass.from_pretrained(
        MODEL_ID,
        quantization_config=bnb_config,
        device_map="auto",
        trust_remote_code=True,
        ignore_mismatched_sizes=True,
        torch_dtype=torch.bfloat16
    )
    
    if LOAD_IN_4BIT:
        model = prepare_model_for_kbit_training(model)

    processor = ProcessorClass.from_pretrained(MODEL_ID, trust_remote_code=True)
    tokenizer = processor.tokenizer if hasattr(processor, "tokenizer") else processor
    if not tokenizer.pad_token:
        tokenizer.pad_token = tokenizer.eos_token
    
    # STABILITY FIX: Use standard ChatML template and ensure truncation is hard-coded in the mapping
    print(f"📂 Loading Ingested Commercial Data: {DATASET_PATH}")
    dataset = load_dataset("json", data_files=DATASET_PATH, split="train")
    
    def format_chatml(example):
        msgs = example.get("messages", [])
        text = ""
        for m in msgs:
            role = m.get("role", "")
            content = m.get("content", "")
            text += f"<|im_start|>{role}\n{content}<|im_end|>\n"
        
        # Explicitly truncate text here to avoid massive sequences triggering CUDA errors
        # Max tokens for L40S safe training is around 1024
        tokenized = tokenizer(text, truncation=True, max_length=1024, padding=False)
        return {"text": tokenizer.decode(tokenized["input_ids"])}

    dataset = dataset.map(format_chatml, remove_columns=dataset.column_names)

    peft_config = LoraConfig(
        r=64,
        lora_alpha=128,
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
        lora_dropout=0.05,
        bias="none",
        task_type="CAUSAL_LM"
    )

    training_args = SFTConfig(
        output_dir=OUTPUT_DIR,
        per_device_train_batch_size=1,
        gradient_accumulation_steps=8,
        learning_rate=1e-4,
        logging_steps=5,
        num_train_epochs=1,
        save_steps=500,
        bf16=True,
        optim="paged_adamw_8bit",
        gradient_checkpointing=True,
        max_length=1024,
         
        packing=False,
        report_to="none",
        remove_unused_columns=False
    )

    trainer = SFTTrainer(
        model=model,
        args=training_args,
        train_dataset=dataset,
        peft_config=peft_config,
         
    )

    print("🔥 Starting Junior Partner Intelligence Training (Stability V4)...")
    trainer.train()
    trainer.save_model(OUTPUT_DIR)
    print(f"✅ Success! Model saved to {OUTPUT_DIR}")

if __name__ == "__main__":
    train()
