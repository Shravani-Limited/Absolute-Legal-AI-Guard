import torch
import os
from datasets import load_dataset
from transformers import (
    AutoModelForVision2Seq,
    AutoProcessor,
    BitsAndBytesConfig,
    TrainingArguments
)
from peft import LoraConfig, prepare_model_for_kbit_training, get_peft_model
from trl import SFTTrainer, SFTConfig

# 1. Configuration - Zenith 9B Expert (Vision-Language)
MODEL_ID = "./legal-ai-guard-9b-zenith-expert"
DATASET_PATH = "data/legal_guard_ultra_master.jsonl"
OUTPUT_DIR = "./legal-ai-guard-ultra-master-v3"

# Access token handling
HF_TOKEN = os.getenv("HF_TOKEN")
if not HF_TOKEN:
    token_path = os.path.expanduser("~/.cache/huggingface/token")
    if os.path.exists(token_path):
        with open(token_path, "r") as f:
            HF_TOKEN = f.read().strip()

def train():
    # 2. Quantization Config
    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_compute_dtype=torch.bfloat16,
        bnb_4bit_use_double_quant=True,
    )

    # 3. Load Model (Vision-Language) & Processor
    print(f"Loading Multimodal model: {MODEL_ID}...")
    torch.cuda.empty_cache()
    
    model = AutoModelForVision2Seq.from_pretrained(
        MODEL_ID,
        quantization_config=bnb_config,
        device_map="auto",
        trust_remote_code=True,
        token=HF_TOKEN,
        torch_dtype=torch.bfloat16
    )
    model = prepare_model_for_kbit_training(model)

    processor = AutoProcessor.from_pretrained(MODEL_ID, trust_remote_code=True, token=HF_TOKEN)
    # Ensure tokenizer/processor consistency for text-only SFT
    if hasattr(processor, "tokenizer"):
        tokenizer = processor.tokenizer
    else:
        tokenizer = processor

    if not tokenizer.pad_token:
        tokenizer.pad_token = tokenizer.eos_token

    # 4. LoRA Config - Zenith Strength
    peft_config = LoraConfig(
        r=64,
        lora_alpha=128,
        # Targeting text-transformer modules only for language fine-tuning
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj", "down_proj"],
        lora_dropout=0.05,
        bias="none",
        task_type="CAUSAL_LM"
    )

    # 5. Training Arguments
    training_args = SFTConfig(
        output_dir=OUTPUT_DIR,
        dataset_text_field="text",
        per_device_train_batch_size=2, # Reduced for VL memory safety
        gradient_accumulation_steps=4, # Effective batch 8
        learning_rate=1e-4,
        logging_steps=5,
        num_train_epochs=1,
        save_steps=500,
        fp16=not torch.cuda.is_bf16_supported(),
        bf16=torch.cuda.is_bf16_supported(),
        optim="paged_adamw_8bit",
        remove_unused_columns=False,
        gradient_checkpointing=True,
    )

    # 6. Load Dataset
    print("Loading dataset...")
    dataset = load_dataset("json", data_files=DATASET_PATH, split="train")

    # Format ChatML for Vision-Language text-only inputs
    def format_chatml(example):
        messages = example["messages"]
        text = tokenizer.apply_chat_template(messages, tokenize=False)
        tokenized = tokenizer(text, truncation=True, max_length=1024, padding=False)
        return {"text": text, "input_ids": tokenized["input_ids"]}

    dataset = dataset.map(format_chatml)

    # 7. Trainer
    trainer = SFTTrainer(
        model=model,
        args=training_args,
        train_dataset=dataset,
        peft_config=peft_config,
        processing_class=tokenizer, # Use tokenizer for text processing
    )

    # 8. Start Zenith Training
    print("Starting 9B Zenith Multimodal Training Run...")
    trainer.train()

    # 9. Save Zenith Adapter
    trainer.save_model(OUTPUT_DIR)
    print(f"✅ Training Complete. Model saved to {OUTPUT_DIR}")

if __name__ == "__main__":
    train()
