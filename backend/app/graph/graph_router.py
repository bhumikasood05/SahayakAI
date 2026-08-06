from langgraph.graph import StateGraph, END

from app.graph.graph_state import GraphState

from app.graph.graph_nodes import (

    rag_node,

    diagnosis_node,

    risk_node,

    treatment_node,

    drug_node,

    explanation_node,

    memory_node

)


# ==========================================
# BUILD HEALTH GRAPH
# ==========================================

def build_health_graph():

    workflow = StateGraph(
        GraphState
    )


    # ======================================
    # ADD NODES
    # ======================================

    workflow.add_node(
        "rag",
        rag_node
    )


    workflow.add_node(
        "diagnosis",
        diagnosis_node
    )


    workflow.add_node(
        "risk",
        risk_node
    )


    workflow.add_node(
        "treatment",
        treatment_node
    )


    workflow.add_node(
        "drug",
        drug_node
    )


    workflow.add_node(
        "explanation",
        explanation_node
    )


    workflow.add_node(
        "memory",
        memory_node
    )


    # ======================================
    # START
    # ======================================

    workflow.set_entry_point(
        "rag"
    )


    # ======================================
    # AGENT FLOW
    # ======================================

    workflow.add_edge(
        "rag",
        "diagnosis"
    )


    workflow.add_edge(
        "diagnosis",
        "risk"
    )


    workflow.add_edge(
        "risk",
        "treatment"
    )


    workflow.add_edge(
        "treatment",
        "drug"
    )


    workflow.add_edge(
        "drug",
        "explanation"
    )


    workflow.add_edge(
        "explanation",
        "memory"
    )


    workflow.add_edge(
        "memory",
        END
    )


    # ======================================
    # COMPILE
    # ======================================

    return workflow.compile()


# ==========================================
# CREATE GRAPH
# ==========================================

health_graph = build_health_graph()


# ==========================================
# ANALYZE HEALTH
# ==========================================

def analyze_health(state):

    result = health_graph.invoke(
        state
    )

    return result