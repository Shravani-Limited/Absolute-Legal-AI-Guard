import os
import torch
import sys
from types import ModuleType

# 0. Compatibility Shims
if "triton" in sys.modules:
    try:
        import triton.ops
    except ImportError:
        triton_ops = ModuleType("triton.ops")
        sys.modules["triton.ops"] = triton_ops
        triton_ops_matmul = ModuleType("triton.ops.matmul_perf_model")
        sys.modules["triton.ops.matmul_perf_model"] = triton_ops_matmul
        triton_ops_matmul.early_config_prune = lambda *args, **kwargs: None
        triton_ops_matmul.estimate_matmul_time = lambda *args, **kwargs: 0

try:
    import bitsandbytes as bnb
    if hasattr(bnb.nn.modules, "Params4bit"):
        original_new = bnb.nn.modules.Params4bit.__new__
        def patched_new(cls, *args, **kwargs):
            kwargs.pop("_is_hf_initialized", None)
            return original_new(cls, *args, **kwargs)
        bnb.nn.modules.Params4bit.__new__ = patched_new
except Exception as e:
    print(f"⚠️ Monkeypatch failed: {e}")

from unsloth import FastLanguageModel
from datasets import load_dataset
from trl import SFTTrainer
from transformers import TrainingArguments
from unsloth import is_bfloat16_supported

# 1. Configuration - ZENITH MEGA OPTIMIZED
MODEL_ID = "huihui-ai/Huihui-Qwen3.5-9B-abliterated" 
OUTPUT_DIR = "./legal-ai-guard-9b-zenith-expert"
MAX_SEQ_LENGTH = 4096 

def train():
    os.environ["PYTORCH_ALLOC_CONF"] = "expandable_segments:True"
    
    hf_token = os.getenv("HF_TOKEN")
    if not hf_token:
        token_path = os.path.expanduser("~/.cache/huggingface/token")
        if os.path.exists(token_path):
            with open(token_path, "r") as f:
                hf_token = f.read().strip()

    print(f"🚀 Loading 9B Unrestricted model (ZENITH OPTIMIZED MODE)...")
    torch.cuda.empty_cache()
    
    # 2. Native Unsloth Load
    model, tokenizer = FastLanguageModel.from_pretrained(
        model_name = MODEL_ID,
        max_seq_length = MAX_SEQ_LENGTH,
        load_in_4bit = True,
        token = hf_token,
        trust_remote_code = True,
    )

    # 3. Add LoRA adapters (Rank 32)
    model = FastLanguageModel.get_peft_model(
        model,
        r = 32, 
        target_modules = ["q_proj", "k_proj", "v_proj", "o_proj",
                         "gate_proj", "up_proj", "down_proj",],
        lora_alpha = 64,
        lora_dropout = 0, 
        bias = "none",
        use_gradient_checkpointing = "unsloth", 
        random_state = 3407,
    )

    # 4. Training Arguments - STABLE HIGH POTENTIAL (UPGRADED CPU)
    training_args = TrainingArguments(
        per_device_train_batch_size = 1, 
        gradient_accumulation_steps = 16, 
        warmup_steps = 20,
        max_steps = -1, 
        num_train_epochs = 1,
        learning_rate = 1e-4,
        fp16 = False, 
        bf16 = True,
        logging_steps = 1,
        optim = "adamw_8bit", 
        weight_decay = 0.01,
        lr_scheduler_type = "cosine",
        seed = 3407,
        output_dir = OUTPUT_DIR,
        report_to = "none",
        save_steps = 250, 
        dataloader_num_workers = 4, 
        dataloader_pin_memory = True, 
    )

    # 5. Load & Aggregate UK Law Library
    print("📂 Aggregating Total UK Law Library...")
    import glob
    all_files = glob.glob("data/*.jsonl")
    
    dataset_list = []
    for file_path in all_files:
        try:
            ds = load_dataset("json", data_files=file_path, split="train")
            
            def universal_formatter(example):
                if "full_text" in example: return {"text": example["full_text"]}
                elif "messages" in example:
                    chat_text = ""
                    for msg in example["messages"]: chat_text += f"{msg['role'].upper()}: {msg['content']}\n"
                    return {"text": chat_text.strip()}
                elif "title" in example and "summary" in example: return {"text": f"{example['title']}\n\n{example['summary']}"}
                elif "text" in example: return {"text": example["text"]}
                return {"text": ""}

            ds = ds.map(universal_formatter, remove_columns=ds.column_names)
            ds = ds.filter(lambda x: len(x["text"]) > 20)
            dataset_list.append(ds)
        except Exception as e: print(f"  ⚠️ Skipping {file_path}: {e}")

    from datasets import concatenate_datasets
    full_dataset = concatenate_datasets(dataset_list)
    print(f"✅ Zenith Mega-Corpus Ready: {len(full_dataset)} samples.")

    # 6. Trainer with Packing
    trainer = SFTTrainer(
        model = model,
        tokenizer = tokenizer,
        train_dataset = full_dataset,
        dataset_text_field = "text",
        max_seq_length = MAX_SEQ_LENGTH,
        dataset_num_proc = 8, 
        packing = True, 
        args = training_args,
    )

    # 7. Start Training
    print("🔥 Starting STABLE ZENITH EXPERT Training Run (UPGRADED HW)...")
    trainer.train()

    # 8. Save
    model.save_pretrained_merged(OUTPUT_DIR, tokenizer, save_method = "lora")

if __name__ == "__main__":
    train()
