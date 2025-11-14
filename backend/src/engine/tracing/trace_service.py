"""Main tracing orchestrator."""

from typing import Any, Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...graph.state import TranslationState
from .execution_tracer import ExecutionTracer
from .llm_tracer import LLMTracer
from .trace_storage import TraceStorage


class TraceService:
    """Main service for tracing execution and LLM calls."""

    def __init__(self, db: Session):
        """Initialize trace service.

        Args:
            db: Database session
        """
        self.db = db
        self.llm_tracer = LLMTracer()
        self.execution_tracer = ExecutionTracer()
        self.trace_storage = TraceStorage(db)

    def trace_llm_call(
        self,
        execution_id: str,
        prompt: str,
        system_prompt: str,
        response: Any,
        model: str,
        metadata: Optional[dict] = None,
    ) -> dict:
        """Trace an LLM call.

        Args:
            execution_id: Execution ID
            prompt: User prompt
            system_prompt: System prompt
            response: LLM response
            model: Model used
            metadata: Additional metadata

        Returns:
            Trace metadata
        """
        return self.llm_tracer.trace_llm_call(
            execution_id, prompt, system_prompt, response, model, metadata
        )

    def trace_execution_step(
        self,
        execution_id: str,
        step_name: str,
        state: TranslationState,
        input_data: Optional[dict] = None,
        output_data: Optional[dict] = None,
    ) -> dict:
        """Trace an execution step.

        Args:
            execution_id: Execution ID
            step_name: Step name
            state: Current state
            input_data: Input data
            output_data: Output data

        Returns:
            Step trace data
        """
        return self.execution_tracer.trace_step(
            execution_id, step_name, state, input_data, output_data
        )

    def store_execution_trace(
        self,
        execution_id: str,
        message_original_id: UUID,
        translation_id: Optional[UUID],
        trace_data: dict[str, Any],
    ) -> dict:
        """Store execution trace.

        Args:
            execution_id: Execution ID
            message_original_id: Original message ID
            translation_id: Translation ID
            trace_data: Trace data

        Returns:
            Stored trace metadata
        """
        return self.trace_storage.store_trace(
            execution_id, message_original_id, translation_id, trace_data
        )

