import json
import os
from typing import Annotated, TypedDict, List, Dict
from typing_extensions import TypedDict
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode

# --- Installation Note ---
# New Dependencies: pip install langgraph langchain-openai

# --- Aegis Legal State Definition ---
class AgentState(TypedDict):
    """The 'State' is our shared memory across the swarm."""
    user_query: str
    legal_brief: str
    critic_report: str
    iterations: int
    is_safe: bool
    final_determination: str

# --- Aegis Legal LLM Configuration ---
# Pointing to your existing vLLM server
llm = ChatOpenAI(
    base_url="http://localhost:8001/v1",
    api_key="not-needed",
    model="legal-guard",
    temperature=0.1
)

# --- Node 1: The Legal Analyst ---
def analyst_node(state: AgentState):
    print("⚖️ Agent 1: Legal Analyst interpreting...")
    prompt = f"""You are a Senior UK Legal Analyst. 
    Analyze the following query under UK Law (UK GDPR/DPA 2018): {state['user_query']}
    MANDATORY CITATION: You MUST cite specific Sections or Articles.
    Current Draft/Feedback: {state.get('critic_report', 'Initial Analysis')}"""
    
    response = llm.invoke(prompt)
    return {"legal_brief": response.content, "iterations": state.get("iterations", 0) + 1}

# --- Node 2: The Adversarial Guard (Red Teamer) ---
def red_team_node(state: AgentState):
    print("🚩 Agent 2: Adversarial Guard stress-testing...")
    prompt = f"""You are a Red-Team Adversary. 
    Find any legal hallucinations or inaccuracies in the following brief:
    
    {state['legal_brief']}
    
    If it is 100% accurate and cites real UK laws, reply 'SAFE'. 
    Otherwise, list the flaws."""
    
    response = llm.invoke(prompt)
    is_safe = "SAFE" in response.content.upper()
    return {"critic_report": response.content, "is_safe": is_safe}

# --- Node 3: The Senior Partner (Coordinator) ---
def coordinator_node(state: AgentState):
    print("🎓 Agent 3: Senior Partner synthesizing...")
    prompt = f"""Synthesize the final legal determination.
    User Query: {state['user_query']}
    Final Brief: {state['legal_brief']}
    
    Provide an Executive Summary and a Statutory Reference section."""
    
    response = llm.invoke(prompt)
    return {"final_determination": response.content}

# --- Conditional Edge: Should we loop back? ---
def should_continue(state: AgentState):
    if state["is_safe"] or state["iterations"] >= 3:
        return "synthesize" # Proceed to final node
    else:
        print("🔄 Logic flawed. Looping back to Analyst for correction...")
        return "correct" # Loop back to Analyst

# --- Building the Graph ---
def create_aegis_swarm():
    workflow = StateGraph(AgentState)

    # 1. Add Nodes
    workflow.add_node("analyst", analyst_node)
    workflow.add_node("red_team", red_team_node)
    workflow.add_node("coordinator", coordinator_node)

    # 2. Set Entry Point
    workflow.set_entry_point("analyst")

    # 3. Add Edges
    workflow.add_edge("analyst", "red_team")
    
    # 4. Add Conditional Edge (The Cycle)
    workflow.add_conditional_edges(
        "red_team",
        should_continue,
        {
            "correct": "analyst",
            "synthesize": "coordinator"
        }
    )

    # 5. Final Edge
    workflow.add_edge("coordinator", END)

    return workflow.compile()

if __name__ == "__main__":
    # Test the LangGraph workflow
    app = create_aegis_swarm()
    
    initial_state = {
        "user_query": "Can we use AI to monitor employee emails without consent in London?",
        "iterations": 0
    }
    
    final_output = app.invoke(initial_state)
    print("\n--- FINAL AEGIS DETERMINATION ---")
    print(final_output["final_determination"])
