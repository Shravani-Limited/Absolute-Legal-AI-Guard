import json
import random

KNOWLEDGE_PATH = "knowledge_base/ukpga_2018_12.json"
OUTPUT_PATH = "data/compliance_train.jsonl"

def generate_data():
    with open(KNOWLEDGE_PATH, 'r') as f:
        data = json.load(f)

    # We'll create simple instruct pairs
    # In a real scenario, you'd use a stronger model (Gpt-4) to generate these
    train_data = []
    
    # Selecting a subset for demonstration/quick train
    # In production, we'd use all 7,500
    sub_data = random.sample(data, min(500, len(data)))

    for item in sub_data:
        content = item['content']
        source = item['source']
        
        # Creating a synthetic instruction
        instruction = f"Explain the rule or definition found in {source} related to: {content[:100]}..."
        response = f"According to the {source}, the following applies: {content}"
        
        # New ChatML format often used by Qwen/Llama
        sample = {
            "messages": [
                {"role": "system", "content": "You are a Senior UK Data Protection Officer. Provide authoritative compliance advice based on UK legislation."},
                {"role": "user", "content": instruction},
                {"role": "assistant", "content": response}
            ]
        }
        train_data.append(sample)

    with open(OUTPUT_PATH, 'w') as f:
        for entry in train_data:
            f.write(json.dumps(entry) + '\n')

    print(f"Generated {len(train_data)} training samples in {OUTPUT_PATH}")

if __name__ == "__main__":
    generate_data()
