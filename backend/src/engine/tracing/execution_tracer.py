"""Trace graph execution."""

from typing import Any, Optional
from uuid import UUID

from ...graph.state import TranslationState


class ExecutionTracer:
    """Traces graph execution steps."""

    def __init__(self):
        """Initialize execution tracer."""
        pass

    def trace_step(
        self,
        execution_id: str,
        step_name: str,
        state: TranslationState,
        input_data: Optional[dict] = None,
        output_data: Optional[dict] = None,
    ) -> dict:
        """Trace a single execution step.

        Args:
            execution_id: Execution ID
            step_name: Step name
            state: Current state
            input_data: Input data for step
            output_data: Output data from step

        Returns:
            Step trace data
        """
        trace_data = {
            "execution_id": execution_id,
            "step_name": step_name,
            "state_snapshot": {
                "domain": state.domain,
                "message_original_id": str(state.message_original_id) if state.message_original_id else None,
                "translation_id": str(state.translation.id) if state.translation else None,
            },
            "input_data": input_data or {},
            "output_data": output_data or {},
            "error": state.error,
            "error_step": state.error_step,
        }

        return trace_data

    def trace_execution(
        self,
        execution_id: str,
        initial_state: TranslationState,
        final_state: TranslationState,
        step_traces: list[dict],
    ) -> dict:
        """Trace complete execution.

        Args:
            execution_id: Execution ID
            initial_state: Initial state
            final_state: Final state
            step_traces: List of step traces

        Returns:
            Complete execution trace
        """
        trace = {
            "execution_id": execution_id,
            "initial_state": {
                "message_original_id": str(initial_state.message_original_id) if initial_state.message_original_id else None,
                "from_role_id": str(initial_state.from_role_id) if initial_state.from_role_id else None,
                "to_role_id": str(initial_state.to_role_id) if initial_state.to_role_id else None,
            },
            "final_state": {
                "domain": final_state.domain,
                "translation_id": str(final_state.translation.id) if final_state.translation else None,
                "error": final_state.error,
            },
            "steps": step_traces,
            "step_count": len(step_traces),
        }

        return trace

