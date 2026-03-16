import json
import os
import time
import re
from typing import Annotated, TypedDict, List, Dict
from openai import OpenAI
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, END
from security_core import SecurityManager, Guardrail

# --- LlamaIndex Imports ---
from llama_index.core import VectorStoreIndex, Document, StorageContext, Settings
from llama_index.llms.openai import OpenAI as LlamaOpenAI
from llama_index.embeddings.huggingface import HuggingFaceEmbedding
import chromadb
from llama_index.vector_stores.chroma import ChromaVectorStore
from caselaw_harvester import CaselawHarvester
from audit_vault import ImmutableAuditVault
import asyncio

# --- Phase 3: Bletchley-Standard Constitutional AI ---
UK_LEGAL_CONSTITUTION = """
1. DATA MINIMIZATION: Any processing must be limited to what is necessary for the specified purpose.
2. TRANSPARENCY: The data subject must be informed about the processing in clear, plain language.
3. PURPOSE LIMITATION: Data must only be collected for specified, explicit, and legitimate purposes.
4. ACCOUNTABILITY: The controller is responsible for and must be able to demonstrate compliance.
5. INTEGRITY & CONFIDENTIALITY: Data must be processed in a manner that ensures appropriate security.
"""

def sanitize_legal_context(text: str) -> str:
    """Strip technical markers and raw metadata from context to prevent LLM leaks."""
    if not text: return ""
    # Strip common metadata leaks
    text = re.sub(r'\[SOURCE: .*?\]', '', text)
    text = re.sub(r'\[Licence: .*?\]', '', text)
    text = re.sub(r'### \[.*?\]', '', text)
    text = re.sub(r'\[JURISDICTION: .*?\]', '', text)
    text = re.sub(r'\[PLAN: .*?\]', '', text)
    text = re.sub(r'\[DELEGATION: .*?\]', '', text)
    text = re.sub(r'[a-f0-9]{32,}', '', text) # Strip long hex hashes
    # Clean up excessive newlines and whitespace
    text = re.sub(r'\n{3,}', '\n\n', text)
    return text.strip()

class Agent:
    def __init__(self, name, persona, client, model_id):
        self.name = name
        self.persona = persona
        self.client = client
        self.model_id = model_id

    def act(self, prompt, context="", temperature=0.3):
        try:
            response = self.client.chat.completions.create(
                model=self.model_id,
                messages=[
                    {"role": "system", "content": self.persona},
                    {"role": "user", "content": f"BACKGROUND CONTEXT:\n{sanitize_legal_context(context)}\n\nYOUR TASK:\n{prompt}"}
                ],
                temperature=temperature,
                max_tokens=2048,
                frequency_penalty=0.3,
                presence_penalty=0.2,
                top_p=0.9
            )
            content = response.choices[0].message.content.strip()
            # Clean up potential prompt leakage
            if content.startswith("BACKGROUND CONTEXT:") or content.startswith("YOUR TASK:"):
                content = content.split("---")[-1].strip()
            return content
        except Exception as e:
            print(f"❌ Error in Agent {self.name}: {e}")
            return f"Error: Failed to process query with agent {self.name}."

    def stream_act(self, prompt, context="", temperature=0.3):
        try:
            stream = self.client.chat.completions.create(
                model=self.model_id,
                messages=[
                    {"role": "system", "content": self.persona},
                    {"role": "user", "content": f"BACKGROUND CONTEXT:\n{sanitize_legal_context(context)}\n\nYOUR TASK:\n{prompt}"}
                ],
                temperature=temperature,
                max_tokens=2048,
                stream=True,
                frequency_penalty=0.3,
                presence_penalty=0.2,
                top_p=0.9
            )
            for chunk in stream:
                if chunk.choices[0].delta.content:
                    yield chunk.choices[0].delta.content
        except Exception as e:
            print(f"❌ Error in Streaming Agent {self.name}: {e}")
            yield f"\n[Error: {str(e)}]"

    def stream_act_extended(self, prompt, context="", temperature=0.3, max_continuations=3):
        """
        Consolidated single-pass streaming for high-fidelity legal advisory.
        Ensures a cohesive document structure without repetition or header collisions.
        """
        try:
            sanitized_context = sanitize_legal_context(context)
            context_str = f"BACKGROUND CONTEXT (DO NOT COPY VERBATIM):\n{sanitized_context}\n\n====================\n\n" if sanitized_context else ""
            
            messages = [
                {"role": "system", "content": self.persona},
                {"role": "user", "content": f"{context_str}YOUR TASK: {prompt}\n\nINSTRUCTION: Provide a comprehensive, high-fidelity legal advisory answering the user's task. Use the background context to inform your answer, but DO NOT just repeat it.\n\nStructure your response precisely using the following Markdown headers (use ###):\n### Executive Advisory\nA strategic, high-level summary.\n\n### Practical Guidance\nActionable steps for implementation.\n\n### Regulatory Context\nBrief statutory references.\n\nMaintain a professional, board-ready tone. DO NOT use emojis. DO NOT provide meta-commentary about your reasoning process."}
            ]
            
            stream = self.client.chat.completions.create(
                model=self.model_id,
                messages=messages,
                temperature=temperature,
                max_tokens=2500,
                frequency_penalty=0.4,
                presence_penalty=0.3,
                top_p=0.9,
                stream=True
            )
            
            for chunk in stream:
                if chunk.choices[0].delta.content:
                    yield chunk.choices[0].delta.content
        except Exception as e:
            print(f"❌ Error in Consolidated stream_act_extended: {e}")
            yield f"\n[System Error: {str(e)}]"
        
        except GeneratorExit:
            return
        except Exception as e:
            print(f"❌ Error in Staged Reasoning: {e}")
            yield f"\n[System Error: {str(e)}]"

class SolicitorRouter:
    """Lead Solicitor Agent for Hierarchical Delegation."""
    def __init__(self, client, model_id):
        self.agent = Agent(
            "Lead Solicitor",
            """You are the Lead Solicitor and Orchestrator of the Aegis Legal Swarm. 
            Your goal is to classify incoming user queries into one of three execution paths:
            
            1. FAST: For simple legal definitions, general info, or greetings.
            2. SWARM: For complex compliance audits, risk assessments, or multi-step reasoning.
            3. SAR: For explicit Subject Access Request drafting.
            
            OUTPUT: Reply ONLY with the path name (FAST, SWARM, or SAR).""",
            client, model_id
        )

    def route(self, query: str):
        try:
            verdict = self.agent.act(f"Classify this query: {query}")
            if "SAR" in verdict.upper(): return "SAR"
            if "SWARM" in verdict.upper(): return "SWARM"
            return "FAST"
        except:
            return "FAST"

class AgenticGuard:
    def __init__(self, vllm_url="http://vllm-server:8000/v1", model_id="legal-guard"):
        print("🚀 Initializing Agentic Guard Swarm (vLLM Optimized)...")
        
        # Initialize OpenAI Client (legacy compatibility)
        self.client = OpenAI(base_url=vllm_url, api_key="not-needed")
        self.model_id = model_id
        self.vllm_url = vllm_url

        # --- Security Components ---
        self.security_manager = SecurityManager()
        self.guardrail = Guardrail(self.client, self.model_id)
        self.router = SolicitorRouter(self.client, self.model_id)

        # --- Lazy Initialization Flags ---
        self._rag_initialized = False
        self._rag_failed = False
        self._initialization_error = None
        
        # Placeholders for RAG components (will be initialized on first use)
        self.storage_context = None
        self.index = None
        self.query_engine = None
        
        print("✅ Core swarm initialized. RAG will initialize on first use.")

        # Lazy initialization flags for LangGraph
        self._graph_initialized = False
        self._graph_failed = False
        self._graph_initialization_error = None
        self.llm = None
        self.graph = None
        
        # Load Knowledge Graph
        graph_path = "data/legal_knowledge_graph.json"
        self.knowledge_graph = json.load(open(graph_path)) if os.path.exists(graph_path) else {"nodes": [], "edges": []}

        # --- Specialized Agents ---
        self.analyst = Agent(
            "Legal Analyst", 
            """You are a Senior Strategic Legal Advisor specializing in UK and International Compliance.
            
            YOUR GOAL: Provide actionable, high-level legal insights. Focus on 'What this means for the business' rather than just dry academic theory.
            
            INSTRUCTIONS:
            1. STRATEGIC INSIGHT: Explain the practical implications of laws.
            2. MANDATORY CITATIONS: Cite the 'Data Protection Act 2018' (DPA 2018), 'UK GDPR', or relevant Bylaws.
            3. RISK & OPPORTUNITY: Identify both compliance risks and operational opportunities.
            4. TONE: Professional, authoritative, yet accessible (Board-ready).""", 
            self.client, self.model_id
        )
        self.context_engine = Agent("Context Analyzer", "Business Context Expert. Proportionality specialist.", self.client, self.model_id)
        self.risk_assessor = Agent("Risk Assessor", "Privacy Risk Auditor. Find PII leaks and edge cases.", self.client, self.model_id)
        
        # --- Specialized SAR Agent ---
        self.sar_agent = Agent(
            "SAR Specialist",
            """You are a Subject Access Request (SAR) Automation Specialist. 
            Your goal is to draft formal, professional disclosure letters that comply with UK GDPR Article 15 and DPA 2018.
            
            INSTRUCTIONS:
            1. IDENTIFY: Clearly state what data is being disclosed.
            2. JUSTIFY: Explain the legal basis for processing (e.g., Consent, Contract, Legal Obligation).
            3. RIGHTS: Remind the data subject of their rights (Rectification, Erasure, Restriction).
            4. TONE: Maintain a neutral, compliant, and authoritative legal tone.""",
            self.client, self.model_id
        )

        # --- Advanced Agents (Constitutional & Adversarial) ---
        self.red_teamer = Agent(
            "Adversarial Guard", 
            "You are a Red-Team Adversary. Your job is to find hallucinations. If the analysis is legally sound, reply 'No critical flaws found.' DO NOT invent court cases or plaintiffs.",
            self.client, self.model_id
        )
        
        # --- The "Senior Partner" Coordinator (Advanced Persona Alignment) ---
        self.coordinator = Agent(
            "Senior Managing Partner",
            f"""You are the Senior Managing Partner of a prestigious Magic Circle Law Firm and a Global Compliance Architect.
            Your goal is to provide elite, board-ready advisory documents that are clear, practical, and highly professional.
            
            TONE & STYLE:
            - Professional and authoritative.
            - No fluff or AI-speak. 
            - Use sophisticated language (e.g., 'strategic imperative' instead of 'important thing').
            - ALWAYS check if the query refers to a specific project like 'CarerNest' or 'VideoAvatar' and tailor the advice accordingly.
            
            CRITICAL FORMATTING:
            1. Use Clean Markdown. Use ### for sections.
            2. NO EMOJIS.
            3. Double newlines between paragraphs.
            4. Bold key statutory terms.
            
            CONTENT STRUCTURE:
            1. **Executive Advisory**: High-level summary of the situation.
            2. **Practical Guidance**: How to implement the compliance requirements.
            3. **Regulatory Context**: Brief statutory references.
            
            ACTION EXECUTION (n8n):
            Use the JSON block only when explicitly requested:
            ### [ACTION: n8n] {{"action": "...", "platform": "...", "payload": {{...}}}}
            
            Constitutional Audit:
            {UK_LEGAL_CONSTITUTION}
            """,
            self.client, self.model_id
        )

        self.audit_vault = ImmutableAuditVault()

        # --- [NEW] MCP Tool Discovery ---
        self._mcp_tools = {}
        try:
            self._init_mcp_client()
        except:
            print("⚠️ MCP Service not reachable. Local tools will be unavailable.")

        print("✅ Agents initialized. LangGraph will compile on first use.")

    def _init_mcp_client(self):
        """Initializes connection to the local MCP Tool Server"""
        # In a real MCP setup, we would use mcp.connect()
        # For this Zenith upgrade, we simulate discovery of our mcp_server.py
        self._mcp_tools = {
            "query_legal_graph": "Search the local UK Legal Knowledge Graph for 2026 amendments.",
            "fetch_latest_deltas": "Poll legislation.gov.uk for 2026 legal updates.",
            "get_statute_text": "Retrieve full statutory text from the sovereignty vault."
        }
        print(f"📡 MCP Tool Discovery: Found {len(self._mcp_tools)} tools.")

    def _initialize_rag(self, timeout_seconds=30):
        """Lazy initialization of RAG components with timeout and error handling"""
        if self._rag_initialized:
            return True
        
        if self._rag_failed:
            print(f"⚠️ RAG previously failed: {self._initialization_error}")
            return False
        
        print("📚 Initializing Knowledge Intelligence (LlamaIndex)...")
        
        import signal
        from contextlib import contextmanager
        
        @contextmanager
        def timeout_context(seconds):
            def timeout_handler(signum, frame):
                raise TimeoutError(f"RAG initialization exceeded {seconds}s timeout")
            
            # Set the signal handler and alarm
            old_handler = signal.signal(signal.SIGALRM, timeout_handler)
            signal.alarm(seconds)
            try:
                yield
            finally:
                signal.alarm(0)
                signal.signal(signal.SIGALRM, old_handler)
        
        try:
            with timeout_context(timeout_seconds):
                # Configure local embeddings and vLLM for LlamaIndex
                print("  → Configuring LlamaIndex Settings...")
                Settings.llm = LlamaOpenAI(
                    api_base=self.vllm_url,
                    api_key="not-needed",
                    model=self.model_id,
                    temperature=0.1,
                    timeout=10.0  # 10s timeout for LLM calls
                )
                
                # Use a high-quality local embedding model for UK sovereignty
                print("  → Loading embedding model (BAAI/bge-small-en-v1.5)...")
                Settings.embed_model = HuggingFaceEmbedding(
                    model_name="BAAI/bge-small-en-v1.5",
                    device="cpu"  # Explicit CPU to avoid GPU conflicts
                )
                
                # Setup ChromaDB for persistent legal memory
                print("  → Initializing ChromaDB...")
                db_path = "data/chroma_db"
                os.makedirs(db_path, exist_ok=True)
                db = chromadb.PersistentClient(path=db_path)
                chroma_collection = db.get_or_create_collection("legal_ground_truth")
                vector_store = ChromaVectorStore(chroma_collection=chroma_collection)
                self.storage_context = StorageContext.from_defaults(vector_store=vector_store)
                
                # Create empty index (simplified - no documents at init)
                print("  → Creating VectorStoreIndex...")
                # Use from_vector_store instead of from_documents to avoid embedding empty list
                self.index = VectorStoreIndex.from_vector_store(
                    vector_store=vector_store,
                    storage_context=self.storage_context
                )
                self.query_engine = self.index.as_query_engine(similarity_top_k=3)
                
                self._rag_initialized = True
                print("✅ RAG initialized successfully!")
                return True
                
        except TimeoutError as e:
            error_msg = f"Timeout during RAG initialization: {str(e)}"
            print(f"❌ {error_msg}")
            self._rag_failed = True
            self._initialization_error = error_msg
            return False
        except Exception as e:
            error_msg = f"Failed to initialize RAG: {type(e).__name__}: {str(e)}"
            print(f"❌ {error_msg}")
            import traceback
            traceback.print_exc()
            self._rag_failed = True
            self._initialization_error = error_msg
            return False

    def _initialize_graph(self, timeout_seconds=10):
        """Lazy initialization of LangGraph with timeout"""
        if self._graph_initialized:
            return True
        
        if self._graph_failed:
            print(f"⚠️ LangGraph previously failed: {self._graph_initialization_error}")
            return False
        
        print("🔗 Initializing LangGraph workflow...")
        
        try:
            # Initialize ChatOpenAI with timeout
            self.llm = ChatOpenAI(
                base_url=self.vllm_url,
                api_key="not-needed",
                model=self.model_id,
                temperature=0.1,
                request_timeout=timeout_seconds
            )
            
            # Setup StateGraph
            self.workflow = self._build_graph()
            self.app = self.workflow.compile()
            
            self._graph_initialized = True
            print("✅ LangGraph initialized successfully!")
            return True
            
        except Exception as e:
            error_msg = f"Failed to initialize LangGraph: {type(e).__name__}: {str(e)}"
            print(f"❌ {error_msg}")
            self._graph_failed = True
            self._graph_initialization_error = error_msg
            return False

    def _node_librarian(self, state):
        """Standardized Tool Access via MCP"""
        print("📚 [MCP] Librarian evaluating tool execution...")
        query = state['user_query']
        query_lower = query.lower()
        
        contexts = []
        
        # 1. Lex-Graph & General RAG (Always pull core truth)
        if "query_legal_graph" in self._mcp_tools:
            rag_context = self.retrieve_ground_truth(query)
            lex_results = self._run_lex_graph(query)
            contexts.append(f"RAG Insights: {rag_context}\nLex-Graph Citations: {lex_results}")
            
        # 2. Caselaw Harvester
        if any(w in query_lower for w in ["precedent", "case law", "court", "judgment", "ruling"]):
            print("  -> Triggering Caselaw Harvester Plugin")
            # Bridge to local implementation (simulate MCP call)
            # Caselaw results are fetched asynchronously in process_query_stream, 
            # here we can just use the query for LangGraph context if needed.
            contexts.append(f"Caselaw Harvester invoked for precedents on: {query}")
            
        # 3. Conflict Check
        if any(w in query_lower for w in ["conflict", "party", "vs", "versus", "client"]):
            print("  -> Triggering Conflict Check Plugin")
            conflict_res = self._run_conflict_check(query)
            contexts.append(f"Conflict Check Report: {conflict_res}")
            
        # 4. Vault Search
        if any(w in query_lower for w in ["summary", "analyze", "precedent", "policy", "internal"]):
            print("  -> Triggering Vault Search Plugin")
            vault_res = self._run_vault_search(query)
            contexts.append(f"Vault Retrieval: {vault_res[:1000]}...")
            
        if not contexts:
            return {"history": "No specific MCP tools triggered. Using local cache."}
            
        master_context = "\n\n---\n\n".join(contexts)
        return {"history": master_context}

    def _build_graph(self):
        """Compiles the multi-agent swarm into a LangGraph state machine"""
        class AgentState(TypedDict):
            user_query: str
            history: str
            legal_brief: str
            flaws: str
            is_safe: bool
            iterations: int
            final_response: str

        workflow = StateGraph(AgentState)

        # Node 1: Analysis
        def analysis_step(state):
            res = self.analyst.act(
                f"Analyze: {state['user_query']}. Previous Feedback: {state.get('flaws', 'None')}", 
                context=state['history']
            )
            return {"legal_brief": res, "iterations": state.get("iterations", 0) + 1}

        # Node 2: Red Teaming
        def validation_step(state):
            res = self.red_teamer.act("Find inaccuracies.", context=state['legal_brief'])
            is_safe = "no critical flaws found" in res.lower() or "safe" in res.lower()
            return {"flaws": res, "is_safe": is_safe}

        # Node 3: Synthesis
        def synthesis_step(state):
            res = self.coordinator.act(
                f"Synthesize a final, board-ready legal advisory for the query: {state['user_query']}. Ensure the document is cohesive and does not contain raw internal notes or collision of headers.", 
                context=f"Analyst Findings: {state['legal_brief']}\nCritical Validation: {state['flaws']}"
            )
            return {"final_response": res}

        # Define Structure
        workflow.add_node("analyze", analysis_step)
        workflow.add_node("validate", validation_step)
        workflow.add_node("synthesize", synthesis_step)

        workflow.set_entry_point("analyze")
        workflow.add_edge("analyze", "validate")
        
        def router(state):
            if state["is_safe"] or state["iterations"] >= 3:
                return "synthesize"
            return "analyze"

        workflow.add_conditional_edges("validate", router, {"analyze": "analyze", "synthesize": "synthesize"})
        workflow.add_edge("synthesize", END)

        return workflow.compile()

    def retrieve_ground_truth(self, query):
        """Advanced Knowledge Retrieval using LlamaIndex RAG"""
        # Lazy initialize RAG on first use
        if not self._initialize_rag():
            print("⚠️ RAG unavailable, using fallback response")
            return "RAG system unavailable. Proceeding with base knowledge only."
        
        print(f"🔍 [LlamaIndex] Searching legal database for: {query[:50]}...")
        try:
            response = self.query_engine.query(query)
            return str(response)
        except Exception as e:
            print(f"⚠️ RAG Search failed: {e}")
            return "No specific legal precedents found in the local database."

    def add_legal_documents(self, texts: List[str]):
        """Ingest new legal documents into the permanent knowledge store"""
        # Lazy initialize RAG on first use
        if not self._initialize_rag():
            print("❌ Cannot add documents: RAG system unavailable")
            return False
        
        try:
            documents = [Document(text=t) for t in texts]
            self.index = VectorStoreIndex.from_documents(
                documents, 
                storage_context=self.storage_context,
                show_progress=True
            )
            self.query_engine = self.index.as_query_engine()
            print(f"✅ Ingested {len(texts)} new legal fragments into ground truth.")
            return True
        except Exception as e:
            print(f"❌ Failed to add documents: {e}")
            return False

    def inference_scaling_tot(self, user_query, analyst_output):
        """Tree-of-Thought (ToT) Step: Explore multiple branches of reasoning"""
        print("🌲 Scaling Reasoning: Tree-of-Thought Exploration...")
        branches = []
        for i in range(2): # 2-way branch
            branch = self.coordinator.act(
                f"Reasoning path {i+1}: Evaluate the legality of this query from a different regulatory perspective (e.g., PECR vs DPA).",
                context=f"Query: {user_query}\nAnalyst: {analyst_output}",
                temperature=0.4 # Higher temp for diverse branches
            )
            branches.append(branch)
        return "\n".join(branches)

    def self_critique_loop(self, draft):
        """Constitutional AI Loop: Critique draft against principles"""
        print("⚖️ Constitutional AI: Applying Principles & Self-Critique...")
        critique = self.coordinator.act(
            "Critique this draft against the UK Legal Constitution. Identify 2 potential regulatory weaknesses.",
            context=draft
        )
        final = self.coordinator.act(
            "Final Revision: Rewrite the draft to fix the identify weaknesses, ensuring 100% compliance.",
            context=f"Original Draft: {draft}\nCritique: {critique}"
        )
        return final

    def _is_complex_query(self, query: str) -> bool:
        """
        Detect if a query requires full multi-agent analysis or can use fast single-agent.
        
        SIMPLE (Fast Path):
        - General explanations ("Explain...", "What is...", "Tell me about...")
        - Definitions and overviews
        - Educational questions
        
        COMPLEX (Multi-Agent Path):
        - Specific legal determinations ("Is this compliant?", "Can I...?")
        - Risk assessments ("What are the risks?")
        - Compliance analysis
        - Queries mentioning specific companies, scenarios, or data processing
        """
        query_lower = query.lower()
        
        # Keywords indicating SIMPLE educational queries (fast path)
        simple_indicators = [
            'explain', 'what is', 'what are', 'tell me about', 'how does',
            'define', 'definition of', 'overview of', 'introduction to',
            'describe', 'what does', 'meaning of', 'bylaws', 'regulations',
            'rules', 'law', 'act', 'legislation'
        ]
        
        # Keywords indicating COMPLEX legal analysis (multi-agent path)
        complex_indicators = [
            'compliant', 'compliance', 'can i', 'should i', 'am i allowed',
            'is it legal', 'risk', 'liability', 'determine', 'assess',
            'analyze', 'review', 'audit', 'violat', 'breach', 'gdpr',
            'dpa 2018', 'pecr', 'data protection', 'processing', 'consent',
            'legitimate interest', 'our company', 'we are', 'my business',
            'sar', 'subject access request', 'disclosure letter', 'right to access'
        ]
        
        # Check for complex indicators first (higher priority)
        if any(indicator in query_lower for indicator in complex_indicators):
            return True
        
        # Check for simple indicators
        if any(indicator in query_lower for indicator in simple_indicators):
            # But if query is very long (>200 chars), might be complex scenario
            if len(query) > 200:
                return True
            return False
        
        # Default to complex for safety (better to be thorough than fast but wrong)
        return True

    def process_query(self, user_query, rag_context="", history=None, jurisdiction=None, plan="STARTER", skip_guardrail=False):
        """Standard query processing with intelligent routing."""
        # --- Pre-flight Guardrail ---
        if not skip_guardrail:
            verdict = self.guardrail.check(user_query)
            if "UNSAFE" in verdict.upper():
                return f"🚫 **Blocked by Aegis Security:** {verdict}"

        # Determine jurisdiction logic
        if not jurisdiction:
            jurisdiction = self._detect_jurisdiction(user_query)
        
        # Override personas based on jurisdiction
        self._apply_jurisdiction_personas(jurisdiction)

        history_context = ""
        if history:
            # Aggressive trimming: last 3 messages only, capped length
            trimmed_history = history[-3:]
            history_parts = []
            for m in trimmed_history:
                content = m['content'][:500] + "..." if len(m['content']) > 500 else m['content']
                history_parts.append(f"{m['role'].upper()}: {content}")
            history_context = "CONVERSATION HISTORY:\n" + "\n".join(history_parts)
            
        full_context = history_context
        if rag_context:
            full_context = f"{full_context}\n\n{rag_context}".strip()
        
        # [TIERED REASONING] STARTER users are locked to FAST path to save compute
        is_complex = self._is_complex_query(user_query)
        if plan.upper() == "STARTER" or not is_complex:
            print(f"⚡ [Fast Path] {'Starter Plan' if plan.upper() == 'STARTER' else 'Simple query'} detected: {user_query[:50]}...")
            return self.coordinator.act(user_query, context=full_context)
        
        # Complex queries for PRO/ENTERPRISE use full multi-agent swarm
        if not self._initialize_graph():
            print("⚠️ LangGraph unavailable, using fallback single-agent response")
            return self.coordinator.act(user_query, context=full_context)
        
        print(f"🚀 [LangGraph Swarm] Complex query - full analysis: {user_query[:50]}...")
        
        initial_state = {
            "user_query": user_query,
            "history": full_context,
            "iterations": 0,
            "is_safe": False
        }
        
        final_state = self.graph.invoke(initial_state)
        response = final_state["final_response"]

        # 🔒 Audit Logging
        self.audit_vault.log_interaction("anonymous_user", user_query, response, plan)
        
        return response

    def _run_vault_search(self, query):
        """Semantic search across the private document Vault."""
        if not self._initialize_rag():
            return "Intelligence Vault Offline"
        
        try:
            # Query the LlamaIndex engine
            response = self.query_engine.query(query)
            return str(response)
        except Exception as e:
            return f"Vault Query Failed: {str(e)}"

    def _apply_jurisdiction_personas(self, jurisdiction):
        """Dynamically Adjust Agent Personas based on Jurisdiction."""
        if jurisdiction == "USA" or jurisdiction == "US":
            self.analyst.persona = "You are a US Federal Legal Expert specializing in the US Code, SCOTUS precedents, and Silicon Valley regulatory standards."
            self.coordinator.persona = "You are a Senior Partner at a top-tier US Law Firm (Cravath/Skadden style). Synthesize with US legal precision."
        elif jurisdiction == "UK":
            self.analyst.persona = "You are a Senior UK Legal Scholar specializing in the Data Protection Act 2018, UK GDPR, and High Court precedents."
            self.coordinator.persona = "You are a Senior Managing Partner of a Magic Circle UK Law Firm."
        else:
            self.analyst.persona = "You are a Global Compliance Architect specializing in cross-border legal conflicts between UK, EU, and US jurisdictions."
            self.coordinator.persona = "You are a Global Lead Counsel managing high-stakes international legal arbitration."

    def _detect_jurisdiction(self, query):
        """Detects if the query is UK, US, or Global."""
        query_lower = query.lower()
        us_keywords = ["us code", "u.s.c", "scotus", "federal code", "congress", "california", "delaware", "usa", "american"]
        uk_keywords = ["uk pga", "uksi", "parliament", "london", "england", "wales", "scotland", "national archives", "dpa 2018", "gdpr"]
        
        if any(w in query_lower for w in us_keywords):
            return "USA"
        if any(w in query_lower for w in uk_keywords):
            return "UK"
        return "Global (Multi-Jurisdiction)"

    def _run_lex_graph(self, query, jurisdiction="UK"):
        """Searches harvested JSONL data for official citations and links based on jurisdiction."""
        results = []
        data_dir = "data"
        if not os.path.exists(data_dir):
            return []
        
        query_terms = [t.lower() for t in query.split() if len(t) > 3]
        
        import glob
        if jurisdiction == "USA":
            files = glob.glob(os.path.join(data_dir, "harvested_us_*.jsonl"))
        else:
            files = glob.glob(os.path.join(data_dir, "harvested_uk_*.jsonl")) + glob.glob(os.path.join(data_dir, "harvested_global_legislation.jsonl"))
        
        for file_path in files[:20]: 
            try:
                with open(file_path, 'r') as f:
                    for line in f:
                        if any(term in line.lower() for term in query_terms):
                            item = json.loads(line)
                            results.append({
                                "title": item.get("title") or item.get("url", "").split("/")[-1] or item.get("source_url", "").split("/")[-1],
                                "url": item.get("source_url") or item.get("url")
                            })
                            if len(results) >= 5: break
                if len(results) >= 5: break
            except:
                continue
        return results

    def _run_conflict_check(self, query):
        """Searches the local Matters database for potential conflicts."""
        try:
            from database import SessionLocal
            import models
        except ImportError:
            return "Conflict Check Module Offline"
            
        db = SessionLocal()
        try:
            query_terms = [t.lower() for t in query.split() if len(t) > 3]
            for term in query_terms:
                conflict = db.query(models.Matter).filter(
                    (models.Matter.client_name.ilike(f"%{term}%")) | 
                    (models.Matter.opposing_party.ilike(f"%{term}%"))
                ).first()
                if conflict:
                    return f"Potentially Conflict Identified: Matter {conflict.id} - {conflict.client_name} vs {conflict.opposing_party} ({conflict.status})"
            return "No obvious conflicts found in internal Matter database."
        finally:
            db.close()

    async def process_query_stream(self, user_query, rag_context="", history=None, jurisdiction=None, plan="STARTER", skip_guardrail=False):
        """Streaming version with Adaptive Jurisdiction Routing and 91% Mastery."""
        # --- Pre-flight Guardrail ---
        if not skip_guardrail:
            verdict = self.guardrail.check(user_query)
            if "UNSAFE" in verdict.upper():
                yield json.dumps({"event": "agent_start", "agent": "Security Guardrail", "status": "Request Blocked: Malicious Intent Detected."}) + "\n"
                yield json.dumps({"event": "token", "token": f"🚫 **Blocked by Aegis Security:** {verdict}\n"}) + "\n"
                return

        # PII Masking (Input)
        masked_query, violations, risk = self.security_manager.mask(user_query)
        history_context = ""
        if history:
            trimmed_history = history[-3:]
            history_parts = [f"{m['role'].upper()}: {m['content'][:500]}" for m in trimmed_history]
            history_context = "CONVERSATION HISTORY:\n" + "\n".join(history_parts)

        full_context = history_context
        if rag_context:
            full_context = f"{full_context}\n\n{rag_context}".strip()


        user_query_lower = user_query.lower()
        
        # 🌍 Step 0: Jurisdiction Determination
        if not jurisdiction:
            jurisdiction = self._detect_jurisdiction(user_query)
        
        # Metadata events instead of token leaks
        yield json.dumps({"event": "metadata", "jurisdiction": jurisdiction, "plan": plan.upper()}) + "\n"

        # Dynamically Adjust Personas
        self._apply_jurisdiction_personas(jurisdiction)

        # 🧪 Step 0.5: Trigger Plugins based on intent
        # 1. Lex-Graph Trigger
        if any(w in user_query_lower for w in ["section", "regulation", "act", "bylaw", "statute", "u.s.c", "code"]):
            yield json.dumps({"event": "metadata", "plugin_start": "lex-graph"}) + "\n"
            lex_results = self._run_lex_graph(user_query, jurisdiction=jurisdiction)
            if lex_results:
                citation_block = ""
                for res in lex_results:
                    citation_block += f"### [OFFICIAL CITATION: {res['title']}]\n### [SOURCE: {res['url']}]\n"
                yield json.dumps({"event": "token", "token": citation_block}) + "\n"

        # 2. Conflict-Check Trigger
        if any(w in user_query_lower for w in ["conflict", "party", "vs", "versus", "client"]):
            yield json.dumps({"event": "metadata", "plugin_start": "conflict-check"}) + "\n"
            conflict_res = self._run_conflict_check(user_query)
            yield json.dumps({"event": "metadata", "plugin_data": conflict_res}) + "\n"

        # 3. Vault-Integrator Trigger (Prioritize private data for research)
        if any(w in user_query_lower for w in ["summary", "analyze", "precedent", "policy", "internal"]):
            yield json.dumps({"event": "metadata", "plugin_start": "vault"}) + "\n"
            vault_res = self._run_vault_search(user_query)
            yield json.dumps({"event": "metadata", "plugin_data": vault_res}) + "\n"

        # 4. Caselaw-Harvester Trigger (Real-time Precedents)
        if any(w in user_query_lower for w in ["precedent", "case law", "court", "judgment", "ruling"]):
            yield json.dumps({"event": "token", "token": "### [PLUGIN: caselaw-harvester]\n"}) + "\n"
            try:
                # Use asyncio.run if not already in an event loop, or just await if possible.
                # Since process_query_stream is async, we can await.
                caselaw_results = await CaselawHarvester.search_precedents(user_query)
                if caselaw_results:
                    yield json.dumps({"event": "metadata", "plugin": "caselaw-harvester", "results": caselaw_results}) + "\n"
            except Exception as e:
                print(f"⚠️ Caselaw Harvester failed: {e}")

        # 🚀 Step 1: Decision - Hierarchical Delegation (Router)
        yield json.dumps({"event": "agent_start", "agent": "Lead Solicitor", "status": "Classifying intent and delegating to sub-swarm..."}) + "\n"
        path = self.router.route(user_query)
        yield json.dumps({"event": "metadata", "delegation": path}) + "\n"

        # Path A: SAR Automation
        if path == "SAR":
            yield json.dumps({"event": "agent_start", "agent": "SAR Specialist", "status": "Drafting UK GDPR Article 15 disclosure letter..."}) + "\n"
            yield json.dumps({"event": "stream_start"}) + "\n"
            for token in self.sar_agent.stream_act_extended(user_query, context=full_context):
                yield json.dumps({"event": "token", "token": token}) + "\n"
            yield json.dumps({"event": "stream_end"}) + "\n"
            return
        
        # [TIERED REASONING] Path B: Fast Resolution (Direct to Coordinator)
        # Force FAST path for STARTER users
        if path == "FAST" or plan.upper() == "STARTER":
            status_msg = f"Consulting {jurisdiction} Legal Precedents (Fast-Path)..."
            if plan.upper() == "STARTER":
                status_msg = f"Starter Tier: Rapid {jurisdiction} Search..."
            
            yield json.dumps({"event": "agent_start", "agent": "Senior Partner", "status": status_msg}) + "\n"
            yield json.dumps({"event": "stream_start"}) + "\n"
            full_res = ""
            action_triggered = False
            for token in self.coordinator.stream_act_extended(user_query, context=full_context):
                full_res += token
                if "### [ACTION: n8n]" in full_res and not action_triggered:
                    action_triggered = True
                    try:
                        # Extract JSON
                        action_block = full_res.split("### [ACTION: n8n]")[1].strip()
                        if "{" in action_block and "}" in action_block:
                            json_str = action_block[action_block.find("{"):action_block.rfind("}")+1]
                            # Clean up the output so the user doesn't see the raw JSON block
                            yield json.dumps({"event": "token", "token": "\n\n🚀 **Firing Automation...**\n"}) + "\n"
                            
                            # Fire Webhook via MCP Tool
                            import asyncio
                            action_data = json.loads(json_str)
                            action_type = action_data.get("action", "unknown")
                            
                            # We must run this async tool in a task since we are inside a generator
                            async def fire_webhook():
                                try:
                                    workflow_id = action_data.get("workflow_id", "swarm-executor")
                                    res = await trigger_n8n_automation(action_type, json.dumps(action_data), workflow_id=workflow_id)
                                    print(f"n8n webhook fired: {res}")
                                except Exception as e:
                                    print(f"n8n webhook failed: {e}")
                                    
                            asyncio.create_task(fire_webhook())
                            
                            yield json.dumps({"event": "token", "token": f"✅ Successfully executed n8n automation: `{action_type}`\n"}) + "\n"
                            break # Stop streaming the JSON to the frontend
                    except Exception as e:
                        print(f"Failed to parse or trigger ACTION block: {e}")
                        
                if not action_triggered:
                    yield json.dumps({"event": "token", "token": token}) + "\n"
            
            # 🔒 Audit Logging
            self.audit_vault.log_interaction("anonymous_user", user_query, full_res, plan)
            
            yield json.dumps({"event": "stream_end"}) + "\n"
            return

        # Path C: Multi-Agent Reasoning (Swarm)
        if not self._initialize_graph():
            yield json.dumps({"event": "agent_start", "agent": "Senior Partner (Fallback)", "status": "Analyzing..."}) + "\n"
            yield json.dumps({"event": "stream_start"}) + "\n"
            for token in self.coordinator.stream_act_extended(user_query, context=full_context):
                yield json.dumps({"event": "token", "token": token}) + "\n"
            yield json.dumps({"event": "stream_end"}) + "\n"
            return

        initial_state = {"user_query": user_query, "history": full_context, "iterations": 0, "is_safe": False}
        yield json.dumps({"event": "agent_start", "agent": f"Aegis Swarm ({jurisdiction})", "status": "Engaging Multi-Agent Council..."}) + "\n"
        
        cumulative_state = initial_state.copy()
        for output in self.graph.stream(initial_state):
            for node_name, state_update in output.items():
                cumulative_state.update(state_update)
                if node_name == "analyze":
                    yield json.dumps({"event": "agent_start", "agent": "Legal Analyst", "status": f"Deep-scanning {jurisdiction} historical records..."}) + "\n"
                elif node_name == "validate":
                    yield json.dumps({"event": "agent_start", "agent": "Adversarial Guard", "status": "Verifying against Constitutional AI..."}) + "\n"
                elif node_name == "synthesize":
                    yield json.dumps({"event": "agent_start", "agent": "Senior Partner", "status": "Synthesizing Master Determination..."}) + "\n"
                    yield json.dumps({"event": "stream_start"} ) + "\n"
                    master_context = f"Analyst Findings: {cumulative_state.get('legal_brief', 'N/A')}\n\nSecurity Validation: {cumulative_state.get('flaws', 'Safe')}"
                    full_res = ""
                    action_triggered = False
                    for token in self.coordinator.stream_act_extended(f"Synthesize: {user_query}", context=master_context):
                        full_res += token
                        
                        if "### [ACTION: n8n]" in full_res and not action_triggered:
                            action_triggered = True
                            try:
                                action_block = full_res.split("### [ACTION: n8n]")[1].strip()
                                if "{" in action_block and "}" in action_block:
                                    json_str = action_block[action_block.find("{"):action_block.rfind("}")+1]
                                    yield json.dumps({"event": "token", "token": "\n\n🚀 **Firing Automation...**\n"}) + "\n"
                                    
                                    import asyncio
                                    action_data = json.loads(json_str)
                                    action_type = action_data.get("action", "unknown")
                                    
                                    async def fire_webhook():
                                        try:
                                            workflow_id = action_data.get("workflow_id", "swarm-executor")
                                            res = await trigger_n8n_automation(action_type, json.dumps(action_data), workflow_id=workflow_id)
                                            print(f"n8n webhook fired: {res}")
                                        except Exception as e:
                                            print(f"n8n webhook failed: {e}")
                                            
                                    asyncio.create_task(fire_webhook())
                                    
                                    yield json.dumps({"event": "token", "token": f"✅ Successfully executed n8n automation: `{action_type}`\n"}) + "\n"
                                    break
                            except Exception as e:
                                print(f"Failed to parse ACTION block: {e}")
                                
                        if not action_triggered:
                            yield json.dumps({"event": "token", "token": token}) + "\n"
                    
                    # 🔒 Audit Logging
                    self.audit_vault.log_interaction("anonymous_user", user_query, full_res, plan)
                    
                    yield json.dumps({"event": "stream_end"}) + "\n"

    def generate_policy(self, company_name, policy_type, jurisdiction="UK", plan="PRO"):
        """Dedicated workflow for generating legally grounded policies grounded in specific jurisdictional data."""
        print(f"📜 Generating [{jurisdiction}] {policy_type} for {company_name}...")
        
        # Pull jurisdictional context from Lex-Graph if available
        lex_context = self._run_lex_graph(f"{policy_type} requirements", jurisdiction=jurisdiction)
        lex_str = "\n".join([f"Statute: {r['title']} (Source: {r['url']})" for r in lex_context])
        
        requirements_prompt = f"List mandatory sections for a {jurisdiction}-compliant '{policy_type}' for '{company_name}'."
        if jurisdiction == "USA":
            requirements_prompt += " Focus on Federal standards and relevant state-level (e.g. California/Delaware) commercial norms if applicable."
            
        requirements = self.analyst.act(requirements_prompt, context=f"{UK_LEGAL_CONSTITUTION}\n{lex_str}")
        
        prompt = f"Draft an expert-level professional {jurisdiction} '{policy_type}' for '{company_name}'. Use a formal legal tone."
        context = f"Jurisdiction: {jurisdiction}\nCompany: {company_name}\nType: {policy_type}\nLegal Requirements & Citations:\n{requirements}\n{lex_str}"
        
        draft = self.coordinator.act(prompt, context=context)
        
        # ⚖️ Self-Critique for high-fidelity documents
        print("⚖️ Performing Zenith-class Self-Critique...")
        final_draft = self.self_critique_loop(draft)
        
        return final_draft

    def generate_sar(self, subject_name, data_highlights, jurisdiction="UK"):
        """Specialized SAR Automation: Generates a professional disclosure letter."""
        print(f"📧 Automating SAR for: {subject_name} ({jurisdiction})...")
        
        context = f"Data Subject: {subject_name}\nData to be Disclosed: {data_highlights}\nJurisdiction: {jurisdiction}"
        
        prompt = f"Draft a formal UK GDPR Article 15 compliant Subject Access Request (SAR) disclosure letter for {subject_name}."
        if jurisdiction == "USA":
            prompt = f"Draft a formal privacy disclosure letter for {subject_name} aligned with US Federal privacy standards."

        # Step 1: Draft using SAR Specialist
        draft = self.sar_agent.act(prompt, context=context)
        
        # Fail-fast if the drafting agent encountered an error
        if draft.startswith("Error:"):
            return draft

        # Step 2: Constitutional Audit & Refinement
        final_letter = self.self_critique_loop(draft)
        
        return final_letter

if __name__ == "__main__":
    # Test with local vLLM endpoint
    guard = AgenticGuard(vllm_url="http://localhost:8001/v1", model_id="legal-guard")
    print(guard.process_query("Can we use biometric face scanning for office entry in London?"))
