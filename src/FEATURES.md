# Aegis Legal Zenith - Feature & Capabilities Documentation

## 1. Web Application Features (Frontend)

The frontend is a modern, responsive Single Page Application (SPA) built with **React**, **TypeScript**, and **Tailwind CSS**.

### **User Experience (UX)**
*   **"Swarm Thinking" Visualization**: A unique UI component that visualizes the multi-agent thought process in real-time (e.g., "Analyst interpreting...", "Red-Teaming logic...", "Constitutional Audit...").
*   **Persistent Chat**: Chat history is automatically saved to local storage, allowing users to refresh or return later without losing context.
*   **Mobile-First Design**: Fully responsive dashboard, navigation, and chat interfaces optimized for phones and tablets.
*   **Dark Mode UI**: Professional "glassmorphism" aesthetic with dynamic background glows and animations.

### **Core Modules**
*   **Legal Chat (Zenith)**:
    *   Direct interface to the 14B parameter Legal Reasoning Model.
    *   Timeline and threat indicators for every message.
    *   Markdown support for structured legal memos.
*   **Policy Drafting Room**:
    *   AI-powered generator for legal documents (Privacy Notices, Cookie Policies, SAR Procedures).
    *   Live preview of generated drafts with simple form inputs.
    *   "Consulting Act 2018..." loading states.
*   **Executive Dashboard**:
    *   Visual analytics of compliance risks.
    *   Active threat monitoring charts.
    *   Quick access to recent audits.
*   **Admin Console**:
    *   User management and role assignment.
    *   System Health monitoring (API latency, Database status).
    *   **SAR Automation Hub**: Dedicated interface for instant Subject Access Request collation and Article 15 letter drafting.
*   **Automation Swarm (n8n)**:
    *   Direct integration with 400+ apps via n8n.
    *   Trigger-based actions for Slack, Email, and Google Sheets directly from the legal chat.

---

## 2. AI Model & Reasoning Architecture (Backend)

The backend utilizes a **Multi-Agent Swarm** architecture powered by **vLLM** for high-performance inference.

### **Inference Engine**
*   **Model**: `Qwen/Qwen2.5-14B-Instruct` (Fine-tuned/LoRA adapted).
*   **Engine**: vLLM (v0.6.3) with OpenAI-compatible API.
*   **Hardware Efficiency**: Optimized for NVIDIA GPUs using PagedAttention and `bfloat16` precision.
*   **LoRA Integration**: Loads custom `legal-guard` Low-Rank Adapters (rank 64) for specialized legal knowledge.

### **The "Agentic Guard" Swarm**
The system does not rely on a single prompt. Instead, it orchestrates a team of specialized AI agents:

1.  **Legal Analyst Agent**:
    *   *Role*: Senior UK Legal Analyst.
    *   *Specialty*: Deep knowledge of **DPA 2018**, **UK GDPR**, and **PECR**.
    *   *Constraint*: Must provide mandatory specific statutory citations (Acts, Sections, Articles).

2.  **Adversarial Guard (Red Team)**:
    *   *Role*: The Critic.
    *   *Function*: proactively attacks the Legal Analyst's draft to find hallucinations, fake court cases, or logic errors.
    *   *Output*: "No critical flaws found" or specific correction requests.

3.  **Senior Managing Partner (Coordinator)**:
    *   *Role*: Final Decision Maker.
    *   *Style*: "Risk-First", "Commercial Verdict", Judicial Tone.
    *   *Output Structure*:
        *   **Executive Summary**: 3 bullet points for busy executives.
        *   **Detailed Analysis**: The technical legal reasoning.
        *   **Statutory References**: A dedicated section listing all cited laws.

### **Advanced Reasoning Capabilities**
*   **Tree-of-Thought (ToT) Scaling**: The system explores multiple reasoning paths (e.g., "Legality vs Ethics" or "PECR vs GDPR") before converging on an answer.
*   **Constitutional AI**: Every response is audited against a defined "UK Legal Constitution" (Data Minimization, Transparency, Purpose Limitation) before being shown to the user.
*   **In-Context Learning (RAG-Lite)**: The system dynamically injects core legal definitions (e.g., UK GDPR Article 9 rules for Biometrics) into the context window to ensure accuracy even without external database access.

---

## 3. Security & Compliance Features

*   **PII Masking**: Automated detection and masking of Personally Identifiable Information in user queries.
*   **Hallucination Control**: Explicit prompts forbidding the invention of case law or plaintiffs.
*   **Audit Trail**: Every interaction is logged with a "Determination ID" for compliance auditing.
*   **Action Interceptor**: A secure middleware that parses LLM intent to prevent unauthorized automation triggers, using `X-Zenith-Auth` shared secrets.

---

## 4. System Health & Observability

To provide high-level operational visibility for **Aegis Legal Zenith**, the Admin Console bridges the gap between low-level hardware performance and high-level agentic reasoning.

### **System Health & Inference Monitoring**

This table provides real-time oversight of the **vLLM engine**, the **Qwen2.5-14B** base model, and the specialized **LoRA adapters**.

| Component | Status | Metric | Latency (P95) | Load/Utilization |
| --- | --- | --- | --- | --- |
| **vLLM Engine (v0.6.3)** | ● Online | 42 Req/Sec | 180ms | 68% KV Cache |
| **Qwen2.5-14B (Base)** | ● Active | 850 Tok/Sec | 240ms | 92% GPU VRAM |
| **legal-guard (LoRA)** | ● Loaded | Rank 64 | +15ms (Overhead) | Active (Rank 64) |
| **Vector DB (RAG-Lite)** | ● Healthy | 12ms Query | 45ms | 1.2M Embeddings |
| **Agent Orchestrator** | ● Online | 4-Stage ToT | 1.2s (Total) | 12 Active Swarms |

### **Deep Dive: Key Technical Metrics**

#### **1. Inference Performance (vLLM & NVIDIA)**
*   **Time to First Token (TTFT)**: Essential for the "Swarm Thinking" visualization. A low TTFT ensures the user sees the first agent's "thought" immediately, even if the total reasoning takes longer.
*   **PagedAttention Efficiency**: Monitoring KV cache usage helps prevent "Out of Memory" (OOM) errors during complex **Tree-of-Thought (ToT)** cycles that expand the context window.

#### **2. LoRA Adapter Health**
*   **Context Switching Latency**: Since you are using a specialized `legal-guard` adapter, it's vital to monitor the overhead added to the base model. Using a rank of 64 provides high accuracy but requires careful memory management on consumer or enterprise GPUs.
*   **Dynamic Loading Status**: Ensures the correct adapter is active when the **Legal Analyst Agent** is triggered.

#### **3. Multi-Agent Coordination**
*   **Agentic Flow Latency**: Measures the total time from the **Coordinator** breaking down the request to the **Managing Partner** delivering the final "Risk-First" verdict.
*   **Determination ID Mapping**: Every entry in the health table should link to a Determination ID, allowing you to trace a "High Risk" verdict back to specific hardware performance or API delays.
