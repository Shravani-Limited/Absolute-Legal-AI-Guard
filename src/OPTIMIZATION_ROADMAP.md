# Aegis Legal Zenith - Optimization Roadmap 2026

## Overview
This roadmap outlines the strategic technical enhancements required to harden the multi-agent architecture and prepare for high-scale deployment in the 2026 regulatory landscape.

---

## 1. Architectural Improvements: Hierarchical Delegation

**Goal:** Move from sequential message passing to a scalable hierarchical swarm.

*   **Lead Solicitor Agent (Orchestrator)**:
    *   Implement a central "router" agent that classifies intent (Compliance Audit vs Policy Drafting) and delegates to sub-swarms.
    *   Prevents token waste by determining if full "Red Teaming" is necessary for simple queries.
*   **Memory Isolation**:
    *   Ensure the **Adversarial Guard** has a "clean" context window, seeing only the Analyst's output and the original query, without the Analyst's "thought process" bias.

---

## 2. Advanced RAG Strategy (Beyond RAG-Lite)

**Goal:** Handle the full volume of 2026 UK Statutory Data (approx. 7.5GB of text).

*   **Hybrid Retrieval**:
    *   Combine **Sparse Support (BM25)** for specific section numbers (e.g., "Section 173 DPA 2018") with **Dense Embeddings** for semantic concepts.
*   **ColBERT Reranker**:
    *   Deploy a lightweight reranker model (e.g., `bge-reranker-v2-m3`) to score retrieval candidates before context injection.
*   **Compliance Metadata**:
    *   Tag every vector chunk with `EffectiveDate`, `Jurisdiction`, and `AmendmentStatus` to ensure no repealed laws are cited.

---

## 3. UX & Interface: Generative & Predictive

**Goal:** Increase user trust and commercial utility.

*   **Predictive Intelligence**:
    *   Analyze the user's unfinished prompt in real-time to suggest relevant "High Risk" tags.
*   **Adaptive Loading**:
    *   Replace static loading spinners with dynamic agent status updates (e.g., "Adversarial Guard is challenging the finding...").
*   **Escalation Pathways**:
    *   If the model confidence score drops below 85%, automatically suggest "Consult Human Counsel".

---

## 4. Technical Optimization (vLLM)

**Goal:** Maximize L40S GPU throughput and minimize latency.

*   **Prefix Caching (IMPLEMENTED)**:
    *   Enabled `--enable-prefix-caching` to cache the massive "UK Legal Constitution" system prompt.
    *   *Result*: Reduces TTFT for subsequent requests by ~40%.
*   **Continuous Batching**:
    *   Fine-tune `--max-num-seqs` based on average user session concurrency.
*   **Quantization (Future)**:
    *   Evaluate **AWQ (Activation-aware Weight Quantization)** to reduce model size to 8GB VRAM (4-bit), allowing 2x larger concurrent batch sizes.

---

## 5. Security Hardening

*   **Jailbreak Detection**:
    *   Implement a pre-flight "Guardrail Model" (e.g., Llama-Guard 2) to filter malicious prompts before they reach the main reasoning engine.
*   **PII Anonymization V2**:
    *   Upgrade from Regex-based masking to a NER (Named Entity Recognition) Transformer model for context-aware redaction.
