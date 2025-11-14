"""Main LangGraph definition for translation pipeline."""

from typing import Literal, Optional
from uuid import uuid4

from langgraph.graph import END, START, StateGraph
from sqlalchemy.orm import Session

from ...domains.base import DomainPlugin
from ...engine.translation import TranslationEngine
from .nodes import (
    create_build_translator_input_node,
    create_call_translator_llm_node,
    create_classify_domain_and_direction_node,
    create_generate_insights_or_alerts_node,
    create_ingest_event_node,
    create_load_relationship_context_node,
    create_persist_original_and_translation_node,
    create_postprocess_and_guardrails_node,
    create_update_memory_indexes_node,
    return_output,
)
from .state import TranslationState

MAX_RETRIES = 3


class TranslationGraph:
    """LangGraph for deterministic translation execution."""

    def __init__(
        self,
        db: Session,
        domain_plugins: dict[str, DomainPlugin],
        model: str = "gpt-4",
        fallback_models: Optional[list[str]] = None,
        enable_insights: bool = True,
    ):
        """Initialize translation graph.

        Args:
            db: Database session
            domain_plugins: Dictionary mapping domain names to domain plugins
            model: LLM model to use
            fallback_models: List of fallback models if primary fails
            enable_insights: Whether to enable insights generation
        """
        self.db = db
        self.domain_plugins = domain_plugins
        self.model = model
        self.fallback_models = fallback_models or ["gpt-3.5-turbo"]

        # Create translation engine
        translation_engine = TranslationEngine(db, model=model)

        # Create all 10 canonical nodes
        ingest_event_node = create_ingest_event_node(db)
        classify_domain_and_direction_node = create_classify_domain_and_direction_node(
            db, domain_plugins
        )
        load_relationship_context_node = create_load_relationship_context_node(db)
        build_translator_input_node = create_build_translator_input_node(
            db, domain_plugins
        )
        call_translator_llm_node = create_call_translator_llm_node(
            db, domain_plugins, model, self.fallback_models
        )
        postprocess_and_guardrails_node = create_postprocess_and_guardrails_node(
            db, translation_engine
        )
        persist_original_and_translation_node = (
            create_persist_original_and_translation_node(db)
        )
        update_memory_indexes_node = create_update_memory_indexes_node(db)
        generate_insights_or_alerts_node = create_generate_insights_or_alerts_node(
            db, enabled=enable_insights
        )

        # Build graph
        workflow = StateGraph(TranslationState)

        # Add all 10 canonical nodes
        workflow.add_node("ingest_event", ingest_event_node)
        workflow.add_node("classify_domain_and_direction", classify_domain_and_direction_node)
        workflow.add_node("load_relationship_context", load_relationship_context_node)
        workflow.add_node("build_translator_input", build_translator_input_node)
        workflow.add_node("call_translator_llm", call_translator_llm_node)
        workflow.add_node("postprocess_and_guardrails", postprocess_and_guardrails_node)
        workflow.add_node("persist_original_and_translation", persist_original_and_translation_node)
        workflow.add_node("update_memory_indexes", update_memory_indexes_node)
        workflow.add_node("generate_insights_or_alerts", generate_insights_or_alerts_node)
        workflow.add_node("return_output", return_output)

        # Add edges - linear flow
        workflow.add_edge(START, "ingest_event")
        workflow.add_edge("ingest_event", "classify_domain_and_direction")
        workflow.add_edge("classify_domain_and_direction", "load_relationship_context")
        workflow.add_edge("load_relationship_context", "build_translator_input")
        workflow.add_edge("build_translator_input", "call_translator_llm")
        workflow.add_edge("call_translator_llm", "postprocess_and_guardrails")

        # Conditional edge: postprocess_and_guardrails → route based on safety checks
        workflow.add_conditional_edges(
            "postprocess_and_guardrails",
            self._route_after_guardrails,
            {
                "retry": "call_translator_llm",
                "escalate": END,
                "continue": "persist_original_and_translation",
            },
        )

        workflow.add_edge("persist_original_and_translation", "update_memory_indexes")
        workflow.add_edge("update_memory_indexes", "generate_insights_or_alerts")
        workflow.add_edge("generate_insights_or_alerts", "return_output")
        workflow.add_edge("return_output", END)

        self.graph = workflow.compile()

    def _route_after_guardrails(
        self, state: TranslationState
    ) -> Literal["retry", "escalate", "continue"]:
        """Route after guardrails check.

        Args:
            state: Current graph state

        Returns:
            Next node to execute
        """
        # If escalation needed, end with error
        if state.should_escalate:
            return "escalate"

        # If retry needed and retries available, retry
        if state.should_retry and state.retry_count < MAX_RETRIES:
            return "retry"

        # Otherwise continue
        return "continue"

    def execute(
        self,
        message_original_id: str,
        from_role_id: Optional[str] = None,
        to_role_id: Optional[str] = None,
        interaction_id: Optional[str] = None,
        relationship_id: Optional[str] = None,
    ) -> TranslationState:
        """Execute translation graph.

        Args:
            message_original_id: Message original ID
            from_role_id: From role profile ID
            to_role_id: To role profile ID
            interaction_id: Interaction ID
            relationship_id: Relationship ID

        Returns:
            Final translation state
        """
        from uuid import UUID

        # Create initial state
        initial_state = TranslationState(
            message_original_id=UUID(message_original_id) if message_original_id else None,
            from_role_id=UUID(from_role_id) if from_role_id else None,
            to_role_id=UUID(to_role_id) if to_role_id else None,
            interaction_id=UUID(interaction_id) if interaction_id else None,
            relationship_id=UUID(relationship_id) if relationship_id else None,
            execution_id=str(uuid4()),
        )

        # Execute graph
        result = self.graph.invoke(initial_state)

        return result

