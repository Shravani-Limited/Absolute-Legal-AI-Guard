import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, pipeline
from peft import PeftModel

model_id = "mistralai/Mistral-7B-v0.3"
adapter_id = "./deployflow-guard-v1"

from transformers import BitsAndBytesConfig

bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16,
)

print(f"Loading base model: {model_id}")
tokenizer = AutoTokenizer.from_pretrained(model_id)
base_model = AutoModelForCausalLM.from_pretrained(
    model_id,
    quantization_config=bnb_config,
    device_map="auto"
)

print(f"Loading adapter: {adapter_id}")
model = PeftModel.from_pretrained(base_model, adapter_id)

pipe = pipeline("text-generation", model=model, tokenizer=tokenizer)

def test_model(instruction):
    prompt = f"Instruction: {instruction}\nResponse:"
    result = pipe(prompt, max_new_tokens=100, do_sample=True, temperature=0.7)
    return result[0]['generated_text']

if __name__ == "__main__":
    test_instruction = "A customer named Alice from London wants to access all their personal data. How should I respond?"
    print("\n--- Testing Model ---")
    print(f"Input: {test_instruction}")
    print(f"Output: {test_model(test_instruction)}")
