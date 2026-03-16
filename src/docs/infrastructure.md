# Infrastructure Evaluation: AWS g5.12xlarge

The **g5.12xlarge** is an excellent mid-to-high tier instance for your "UK Compliance Agent." It provides a significant amount of GPU power for a startup budget.

## 1. Instance Specifications
*   **GPUs:** 4 x NVIDIA A10G (24GB VRAM each).
*   **Total VRAM:** **96 GB**.
*   **CPU / RAM:** 48 vCPUs and 192 GB System RAM.
*   **London Price:** ~$7.20 / hour (On-Demand).

## 2. Suitability for Your Model

### Can it run Llama 3 70B?
**Yes, easily.** 
*   A 70B model in 4-bit quantization (standard for production) requires ~40-45 GB of VRAM. 
*   Since you have 96 GB, you can run the model and still have ~50 GB left over for caching long documents (crucial for Legal RAG) or running other microservices.

### Can it build/fine-tune the model?
**Yes, using PEFT/QLoRA.**
*   Fine-tuning a 70B model normally requires ~160GB+ (A100 territory).
*   However, with **QLoRA (4-bit quantization)**, the requirement drops to ~48GB.
*   The g5.12xlarge is perfect for this. You can trigger a fine-tuning job on your scraped UK data and it should complete within a few hours for a few thousand examples.

## 3. Cost Strategy (The Startup Way)
Running a g5.12xlarge 24/7 will cost around **$5,200 per month**. For a startup, I recommend:

1.  **Spot Instances:** For fine-tuning, use AWS Spot Instances. This can reduce the price by **60-90%** (down to ~$2.00/hour).
2.  **Inference Server:** For the live web application, start with a smaller **g5.2xlarge** (1 GPU) for the web UI, and use the large instance only when you have high traffic.
3.  **Serverless Inference:** Alternatively, use **Amazon SageMaker JumpStart** or **AWS Bedrock** to host the "Base Model" and only pay per token, keeping your complexity low.

---

> [!TIP]
> **Recommendation:** The g5.12xlarge is your "Workhorse." Use it for the initial **Data Processing** and **Model Fine-Tuning**. For serving the actual website to customers, you can likely downsize to save money.

> [!IMPORTANT]
> **Location:** Always ensure you launch this in the **eu-west-2 (London)** region to comply with UK government data residency requirements.
