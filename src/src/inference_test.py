import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from peft import PeftModel
import os

# 1. Configuration
BASE_MODEL_ID = "Qwen/Qwen2.5-14B-Instruct"
ADAPTER_DIR = "./legal-ai-guard-ultra-master"
HF_TOKEN = os.getenv("HF_TOKEN")

def run_inference(prompt):
    print(f"\n📝 User Question: {prompt}")
    
    # 2. Quantization (needed to fit in memory for inference too)
    bnb_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_compute_dtype=torch.bfloat16,
        bnb_4bit_use_double_quant=True,
    )

    # 3. Load Base Model
    print("🚀 Loading Base Model...")
    model = AutoModelForCausalLM.from_pretrained(
        BASE_MODEL_ID,
        quantization_config=bnb_config,
        device_map="auto",
        trust_remote_code=True,
        token=HF_TOKEN,
        torch_dtype=torch.bfloat16
    )

    # 4. Load Adapter
    print("⚡ Loading Ultra Master Adapter...")
    model = PeftModel.from_pretrained(model, ADAPTER_DIR)
    model.eval()

    # 5. Tokenizer
    tokenizer = AutoTokenizer.from_pretrained(BASE_MODEL_ID, trust_remote_code=True, token=HF_TOKEN)

    # 6. Format Message
    messages = [
        {"role": "system", "content": "You are a Senior UK Legal Compliance Officer. Provide precise advice with statutory citations and official URLs."},
        {"role": "user", "content": prompt}
    ]
    
    input_text = tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
    inputs = tokenizer(input_text, return_tensors="pt").to("cuda")

    # 7. Generate
    print("🤖 Generating Legal Response...")
    with torch.no_grad():
        outputs = model.generate(
            **inputs,
            max_new_tokens=512,
            temperature=0.1, # Low temperature for precision
            top_p=0.9,
            repetition_penalty=1.1,
            do_sample=True,
            pad_token_id=tokenizer.eos_token_id
        )

    response = tokenizer.decode(outputs[0], skip_special_tokens=True)
    # Clean up the output to show just the assistant's part
    assistant_part = response.split("assistant")[-1].strip()
    
    print("\n" + "="*50)
    print("⚖️ LEGAL AI GUARD RESPONSE:")
    print(assistant_part)
    print("="*50 + "\n")

if __name__ == "__main__":
    # Test Prompts
    test_prompts = [
        "What are the main principles of Data Protection under the DPA 2018?",
        "Explain the requirements for a Subject Access Request (SAR) and provide official citations."
    ]
    
    for p in test_prompts:
        run_inference(p)
