import torch
import json
import os
from typing import TypedDict, List
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from peft import PeftModel
from langgraph.graph import StateGraph, END

# --- Phase 3: Bletchley-Standard Constitutional AI ---
UK_LEGAL_CONSTITUTION = """
1. DATA MINIMIZATION: Any processing must be limited to what is necessary for the specified purpose.
2. TRANSPARENCY: The data subject must be informed about the processing in clear, plain language.
3. PURPOSE LIMITATION: Data must only be collected for specified, explicit, and legitimate purposes.
4. ACCOUNTABILITY: The controller is responsible for and must be able to demonstrate compliance.
5. INTEGRITY & CONFIDENTIALITY: Data must be processed in a manner that ensures appropriate security.
"""

class AgentState(TypedDict):
    query: str
    context: str
    legal_brief: str
    red_team_critique: str
    final_determination: str

class Agent:
    def __init__(self, name, persona, model, tokenizer):
        self.name = name
        self.persona = persona
        self.model = model
        self.tokenizer = tokenizer

    def act(self, prompt, context="", temperature=0.1):
        messages = [
            {"role": "system", "content": self.persona},
            {"role": "user", "content": f"Context: {context}\n\nTask: {prompt}"}
        ]
        input_text = self.tokenizer.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
        inputs = self.tokenizer(input_text, return_tensors="pt").to("cuda" if torch.cuda.is_available() else "cpu")
        
        with torch.no_grad():
            outputs = self.model.generate(
                **inputs,
                max_new_tokens=512,
                temperature=temperature,
                do_sample=True,
                pad_token_id=self.tokenizer.eos_token_id
            )
        
        response = self.tokenizer.decode(outputs[0], skip_special_tokens=True)
        return response.split("assistant")[-1].strip()

class AgenticGuard:
    def __init__(self, model_path, base_model_id):
        print("🚀 Initializing Agentic Guard Swarm (Advanced v2.1 with LangGraph)...")
        
        if torch.cuda.is_available():
            bnb_config = BitsAndBytesConfig(
                load_in_4bit=True,
                bnb_4bit_quant_type="nf4",
                bnb_4bit_compute_dtype=torch.bfloat16,
                bnb_4bit_use_double_quant=True,
            )
        else:
            bnb_config = None

        self.tokenizer = AutoTokenizer.from_pretrained(base_model_id, trust_remote_code=True)
        base_model = AutoModelForCausalLM.from_pretrained(
            base_model_id,
            quantization_config=bnb_config,
            device_map="auto" if torch.cuda.is_available() else None,
            trust_remote_code=True,
            torch_dtype=torch.float16 if not torch.cuda.is_available() else torch.bfloat16
        )
        self.model = PeftModel.from_pretrained(base_model, model_path)
        self.model.eval()

        # Load Knowledge Graph
        graph_path = "data/legal_knowledge_graph.json"
        self.knowledge_graph = json.load(open(graph_path)) if os.path.exists(graph_path) else {"nodes": [], "edges": []}

        # --- Specialized Agents ---
        self.analyst = Agent("Legal Analyst", "Senior UK Legal Analyst. Use DPA 2018/GDPR. Mandatory Citations.", self.model, self.tokenizer)
        self.red_teamer = Agent("Red Teamer", "You are a Red-Team Adversary. Find legal inaccuracies or hallucinations.", self.model, self.tokenizer)
        self.coordinator = Agent(
            "Senior Managing Partner",
            f"""You are the Senior Managing Partner. Synthesize reports into a master compliance determination.
            {UK_LEGAL_CONSTITUTION}""",
            self.model, self.tokenizer
        )

        # Build Workflow
        self.workflow = self._create_workflow()

    def _create_workflow(self):
        workflow = StateGraph(AgentState)

        # Define Nodes
        workflow.add_node("librarian", self._node_librarian)
        workflow.add_node("analyst", self._node_analyst)
        workflow.add_node("red_teamer", self._node_red_teamer)
        workflow.add_node("coordinator", self._node_coordinator)

        # Define Edges
        workflow.set_entry_point("librarian")
        workflow.add_edge("librarian", "analyst")
        workflow.add_edge("analyst", "red_teamer")
        workflow.add_edge("red_teamer", "coordinator")
        workflow.add_edge("coordinator", END)

        return workflow.compile()

    def _node_librarian(self, state: AgentState):
        print("📚 Librarian searching graph...")
        query = state['query']
        relevant = [node['id'] for node in self.knowledge_graph['nodes'] if node['label'].lower() in query.lower()]
        related = [f"Related Law: {edge['target']}" for edge in self.knowledge_graph['edges'] if edge['source'] in relevant]
        context = "\n".join(related) if related else "No graph offsets."
        return {"context": context}

    def _node_analyst(self, state: AgentState):
        print("⚖️ Analyst interpreting...")
        brief = self.analyst.act(state['query'], context=state['context'])
        return {"legal_brief": brief}

    def _node_red_teamer(self, state: AgentState):
        print("🚩 Red-Teaming: Stress-testing logic...")
        flaws = self.red_teamer.act("Find any legal inaccuracies or hallucinations in this brief.", context=state['legal_brief'])
        return {"red_team_critique": flaws}

    def _node_coordinator(self, state: AgentState):
        print("🎓 Synthesis: Building Final Determination...")
        master_context = f"Analyst Brief: {state['legal_brief']}\nRed-Team Critique: {state['red_team_critique']}"
        determination = self.coordinator.act("Generate a master compliance determination.", context=master_context)
        return {"final_determination": determination}

    def process_query(self, user_query):
        initial_state = {
            "query": user_query,
            "context": "",
            "legal_brief": "",
            "red_team_critique": "",
            "final_determination": ""
        }
        final_state = self.workflow.invoke(initial_state)
        return final_state['final_determination']

if __name__ == "__main__":
    guard = AgenticGuard("./legal-ai-guard-ultra-master", "Qwen/Qwen2.5-14B-Instruct")
    print(guard.process_query("Can we use biometric face scanning for office entry in London?"))
