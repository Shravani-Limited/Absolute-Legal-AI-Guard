from unsloth import FastLanguageModel
import torch

model_path = "/home/ubuntu/DeployFlow-Guard/legal-ai-guard-32b-ultra-expert"
output_path = "/home/ubuntu/DeployFlow-Guard/legal-ai-guard-32b-zenith-awq"

print(f"🔄 Loading merged 16-bit model from {model_path}...")
model, tokenizer = FastLanguageModel.from_pretrained(
    model_name = model_path,
    max_seq_length = 2048,
    load_in_4bit = False, # Load in 16-bit to quantize properly
)

print(f"⚙️ Quantizing to AWQ (4-bit)...")
# Note: AWQ export requires autoawq. If not available, we can fallback to GGUF or 4-bit LoRA.
try:
    model.save_pretrained_merged(output_path, tokenizer, save_method = "awq")
    print(f"✅ Success! AWQ model saved to {output_path}")
except Exception as e:
    print(f"❌ AWQ Export failed: {e}")
    print("🔄 Falling back to 4-bit GGUF export...")
    model.save_pretrained_gguf(output_path, tokenizer, quantization_method = "q4_k_m")
    print(f"✅ Success! GGUF model saved to {output_path}")
