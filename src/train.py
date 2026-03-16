import torch
from datasets import load_dataset
from transformers import (
    AutoModelForCausalLM,
    AutoTokenizer,
    BitsAndBytesConfig
)
from peft import LoraConfig, prepare_model_for_kbit_training
from trl import SFTTrainer, SFTConfig

# 1. Configuration
# Mistral-7B-v0.3 used to avoid gating issues
model_id = "mistralai/Mistral-7B-v0.3" 
dataset_path = "data/train.jsonl"
output_dir = "./deployflow-guard-v1"

# 2. Quantization Config (QLoRA)
bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16,
    bnb_4bit_use_double_quant=True,
)

# 3. Load Tokenizer & Model
tokenizer = AutoTokenizer.from_pretrained(model_id)
# Ensure pad_token is set for Mistral
if tokenizer.pad_token is None:
    tokenizer.pad_token = tokenizer.eos_token

model = AutoModelForCausalLM.from_pretrained(
    model_id,
    quantization_config=bnb_config,
    device_map="auto",
    trust_remote_code=True
)
# Still call this for k-bit training stability
model = prepare_model_for_kbit_training(model)

# 4. LoRA Config
peft_config = LoraConfig(
    r=16,
    lora_alpha=32,
    target_modules=["q_proj", "v_proj"],
    lora_dropout=0.05,
    bias="none",
    task_type="CAUSAL_LM"
)
# REMOVED: model = get_peft_model(model, peft_config)

# 5. Training Arguments
training_args = SFTConfig(
    output_dir=output_dir,
    per_device_train_batch_size=4,
    gradient_accumulation_steps=4,
    learning_rate=2e-4,
    logging_steps=10,
    max_steps=100,
    bf16=True,
    save_steps=50,
    report_to="none",
    dataset_text_field="instruction",
    packing=False, 
    max_length=2048 
)

# 6. Trainer
# SFTTrainer will wrap the model with peft_config for us.
trainer = SFTTrainer(
    model=model,
    train_dataset=load_dataset("json", data_files=dataset_path, split="train"),
    peft_config=peft_config,
    processing_class=tokenizer,
    args=training_args,
)

# 7. Start Training
if __name__ == "__main__":
    print("Starting fine-tuning for DeployFlow Guard...")
    trainer.train()
    trainer.save_model(output_dir)
    print(f"Training complete. Model saved to {output_dir}")
