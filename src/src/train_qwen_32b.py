import os
import torch
import sys
from types import ModuleType

# 0. Compatibility Shims
# Fix A: ModuleNotFoundError: No module named 'triton.ops' with Triton 3.x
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

# Fix B: TypeError: Params4bit.__new__() got an unexpected keyword argument '_is_hf_initialized'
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
import torch
import os
from datasets import load_dataset
from trl import SFTTrainer
from transformers import TrainingArguments
from unsloth import is_bfloat16_supported
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig

# 1. Configuration - 9B UNRESTRICTED (ZENITH 3.5)
MODEL_ID = "huihui-ai/Huihui-Qwen3.5-9B-abliterated" 
DATASET_PATH = "data/uk_caselaw_full_text.jsonl" # High quality 542MB case law corpus
OUTPUT_DIR = "./legal-ai-guard-9b-zenith-expert"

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

    print(f"🚀 Loading 9B Unrestricted model (ZENITH MODE)...")
    torch.cuda.empty_cache()
    
    # 2. Native Unsloth Load (Direct 4-bit)
    model, tokenizer = FastLanguageModel.from_pretrained(
        model_name = MODEL_ID,
        max_seq_length = 1024, # Increased context for 9B
        load_in_4bit = True,
        token = hf_token,
        trust_remote_code = True,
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

    # 5. Load & Aggregate "Total UK Law" Library
    print("📂 Aggregating Total UK Law Library (Case Law + Statutes + Subject Books)...")
    import glob
    
    # Define patterns for all legal datasets
    all_files = glob.glob("data/*.jsonl")
    
    dataset_list = []
    for file_path in all_files:
        try:
            print(f"  + Ingesting {os.path.basename(file_path)}...")
            ds = load_dataset("json", data_files=file_path, split="train")
            
            # Universal Formatter: Handling different schemas across the library
            def universal_formatter(example):
                # Priority 1: Full Text (Judicial Decisions)
                if "full_text" in example:
                    return {"text": example["full_text"]}
                # Priority 2: Chat-based Compliance (Professional Advice)
                elif "messages" in example:
                    chat_text = ""
                    for msg in example["messages"]:
                        chat_text += f"{msg['role'].upper()}: {msg['content']}\n"
                    return {"text": chat_text.strip()}
                # Priority 3: Statutory Metadata (Law Descriptions)
                elif "title" in example and "summary" in example:
                    return {"text": f"{example['title']}\n\n{example['summary']}"}
                # Priority 4: Fallback
                elif "text" in example:
                    return {"text": example["text"]}
                return {"text": ""}

            ds = ds.map(universal_formatter, remove_columns=ds.column_names)
            # Filter out empty strings
            ds = ds.filter(lambda x: len(x["text"]) > 20)
            dataset_list.append(ds)
        except Exception as e:
            print(f"  ⚠️ Skipping {file_path} due to error: {e}")

    # Concatenate everything into the Zenith Mega-Corpus
    from datasets import concatenate_datasets
    full_dataset = concatenate_datasets(dataset_list)
    print(f"✅ Zenith Mega-Corpus Ready: {len(full_dataset)} total law samples.")

    # 6. Trainer
    trainer = SFTTrainer(
        model = model,
        tokenizer = tokenizer,
        train_dataset = full_dataset,
        dataset_text_field = "text",
        max_seq_length = 1024,
        dataset_num_proc = 4,
        args = training_args,
    )

    # 7. Start Training
    print("🔥 Starting 9B ZENITH EXPERT Training Run (Case Law Specialist)...")
    trainer.train()

    # 8. Save
    model.save_pretrained_merged(OUTPUT_DIR, tokenizer, save_method = "lora")
    print(f"✅ Training Complete. Adapter saved to {OUTPUT_DIR}")

if __name__ == "__main__":
    train()
