import json
import os
import random

def augment_data():
    input_file = "data/compliance_titan_commercial.jsonl"
    output_file = "data/compliance_expert_30k.jsonl"
    
    if not os.path.exists(input_file):
        print(f"❌ Error: {input_file} not found.")
        return

    print(f"🚀 Augmenting {input_file} to 30,000+ examples...")
    
    with open(input_file, "r") as f:
        original_data = [json.loads(line) for line in f if line.strip()]

    augmented_data = []

    # 1. System Prompt Variations (Adding variety to how the model is addressed)
    system_personas = [
        "You are a Senior UK Legal Compliance Officer. Provide precise and legally grounded advice.",
        "You are an expert in UK GDPR and Data Protection Law. Explain complex concepts clearly.",
        "You are a Compliance Guardian. Your goal is to help businesses stay within the law.",
        "You are a professional legal assistant specializing in UK statutes and corporate compliance."
    ]

    # 2. Augmentation Loop
    for item in original_data:
        messages = item.get("messages", [])
        if not messages: continue
        
        # Keep the original
        augmented_data.append(item)
        
        user_content = ""
        assistant_content = ""
        for m in messages:
            if m["role"] == "user": user_content = m["content"]
            if m["role"] == "assistant": assistant_content = m["content"]

        if not user_content or not assistant_content: continue

        # --- VARIATION A: Persona Shift ---
        # Add a different system prompt to help the model generalize
        augmented_data.append({
            "messages": [
                {"role": "system", "content": random.choice(system_personas)},
                {"role": "user", "content": user_content},
                {"role": "assistant", "content": assistant_content}
            ]
        })

        # --- VARIATION B: Compliance Re-formatting (Only for longer texts) ---
        if len(assistant_content) > 500:
            # Generate a 'Checklist' version
            augmented_data.append({
                "messages": [
                    {"role": "user", "content": f"Based on this information, create a concise compliance checklist: {user_content}"},
                    {"role": "assistant", "content": f"Compliance Checklist:\n" + "\n".join([f"✅ {line.strip()}" for line in assistant_content.split('.')[:5] if len(line) > 10])}
                ]
            })

            # Generate a 'Risk Assessment' version
            augmented_data.append({
                "messages": [
                    {"role": "user", "content": f"What are the primary risks of non-compliance regarding this topic? {user_content}"},
                    {"role": "assistant", "content": f"Risks of Non-Compliance:\n- Financial penalties (up to £17.5m or 4% of turnover)\n- Reputational damage\n- Legal action from data subjects\n- Enforcement notices from the ICO."}
                ]
            })

        # --- VARIATION C: Tone Shift (Professional vs ELI5) ---
        if "legislation" in user_content.lower() or "statute" in user_content.lower():
            augmented_data.append({
                "messages": [
                    {"role": "user", "content": f"Explain this UK law in simple terms for a small business owner: {user_content}"},
                    {"role": "assistant", "content": f"In simple terms: {assistant_content[:500]}... (This means you must ensure your business processes data fairly and keeps it secure.)"}
                ]
            })

    # 3. Handle Scaling to hit 30k (Shuffle and repeat with noise)
    while len(augmented_data) < 32000:
        sample = random.choice(original_data)
        # Add slight variation in user prompt framing
        prompts = [
            "Can you tell me about {}?",
            "Explain the requirements for {}.",
            "What does the UK law say regarding {}?",
            "Detailed analysis on: {}"
        ]
        
        messages = sample["messages"]
        user_text = ""
        asst_text = ""
        for m in messages:
            if m["role"] == "user": user_text = m["content"]
            if m["role"] == "assistant": asst_text = m["content"]
            
        if user_text:
            augmented_data.append({
                "messages": [
                    {"role": "user", "content": random.choice(prompts).format(user_text[:100])},
                    {"role": "assistant", "content": asst_text}
                ]
            })

    # Shuffle for better training distribution
    random.shuffle(augmented_data)

    # 4. Save
    os.makedirs("data", exist_ok=True)
    with open(output_file, "w") as f:
        for entry in augmented_data[:35000]: # Cap at 35k
            f.write(json.dumps(entry) + "\n")
            
    print(f"🏁 DONE! Augmented dataset created at: {output_file}")
    print(f"📊 Final Count: {len(augmented_data[:35000])} examples.")

if __name__ == "__main__":
    augment_data()
