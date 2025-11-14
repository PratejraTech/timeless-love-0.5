"""Graph edge definitions."""

from langgraph.graph import END, START


def create_edges() -> dict:
    """Create graph edges for translation flow.

    Returns:
        Dictionary mapping nodes to next nodes
    """
    return {
        START: "classification",
        "classification": "context_retrieval",
        "context_retrieval": "translation",
        "translation": "validation",
        "validation": "storage",
        "storage": END,
    }

