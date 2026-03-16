# DeployFlow Guard: The UK AI Compliance Agent

Welcome to the **DeployFlow Guard** project repository. This project is dedicated to building the UK's leading "Safe AI Deployment" platform, specifically designed to comply with the **UK Data (Use and Access) Act 2025**.

## Project Structure
```text
DeployFlow-Guard/
├── docs/                      # Strategic Research & Blueprints
│   ├── ai_strategy_roadmap.md  # Market gaps and startup strategy
│   ├── blueprint.md           # Product features and architecture
│   ├── branding.md            # Brand positioning for DeployFlow.io
│   ├── data_sources.md        # Where to get UK legal & safety data
│   ├── frontier_requirements.md # Requirements for Claude-class models
│   ├── hybrid_strategy.md     # Engineering strategy (Base LLM + RAG)
│   └── infrastructure.md      # AWS g5.12xlarge sizing & cost
├── src/                       # Source Code
│   └── main.py                # MVP: UK PII Masking Firewall
├── requirements.txt           # Python Dependencies
└── README.md                  # This file
```

## Getting Started
1.  **Environment Setup:**
    ```bash
    pip install -r requirements.txt
    ```
2.  **Configuration:**
    Create a `.env` file in the root directory and add your Anthropic API key:
    ```text
    ANTHROPIC_API_KEY=your_key_here
    ```
3.  **Run the MVP:**
    ```bash
    python src/main.py
    ```

## Launching Training
To train your own specialized UK Compliance model "in one go":

1.  **Prepare the Data:**
    This script generates 1,000 high-quality synthetic instruction-response pairs focusing on UK GDPR and the 2025 Data Act.
    ```bash
    python src/prepare_data.py
    ```
2.  **Run Fine-Tuning:**
    This script launches a QLoRA fine-tuning session. It is optimized for the **g5.12xlarge** (4 GPUs).
    ```bash
    python src/train.py
    ```

## Development Path
*   **Phase 1:** UK PII Masking (Current MVP).
*   **Phase 2:** Instruction Tuning on UK Legal Context (Current scripts).
*   **Phase 3:** RAG Integration with ICO Real-time Guidance.
