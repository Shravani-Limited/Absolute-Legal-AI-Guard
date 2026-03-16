from unsloth import FastLanguageModel
import torch
import os
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig

MODEL_ID = "unsloth/Qwen3.5-35B-A3B"

def test_load():
    print("Testing load with LATEST Unsloth + BitsAndBytesConfig offloading...")
    try:
        bnb_config = BitsAndBytesConfig(
            load_in_4bit=True,
            bnb_4bit_compute_dtype=torch.bfloat16,
            bnb_4bit_quant_type="nf4",
            bnb_4bit_use_double_quant=True,
            llm_int8_enable_fp32_cpu_offload=True
        )

        tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)
        model = AutoModelForCausalLM.from_pretrained(
            MODEL_ID,
            quantization_config=bnb_config,
            device_map="auto",
            token=os.getenv("HF_TOKEN"),
            trust_remote_code=True
        )
        print("Success! Model loaded with CPU offload.")
        
        # Patch with Unsloth
        model, tokenizer = FastLanguageModel.from_pretrained(
            model = model,
            tokenizer = tokenizer,
            max_seq_length = 512,
        )
        print("Success! Unsloth patch applied.")
        
    except Exception as e:
        print(f"Failed with error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_load()
