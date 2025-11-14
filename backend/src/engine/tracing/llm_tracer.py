"""Trace LLM calls (LangSmith integration)."""

import os
from typing import Any, Optional

from langsmith import Client


class LLMTracer:
    """Traces LLM calls using LangSmith."""

    def __init__(self, api_key: Optional[str] = None):
        """Initialize LLM tracer.

        Args:
            api_key: LangSmith API key (from env if None)
        """
        self.api_key = api_key or os.getenv("LANGSMITH_API_KEY")
        self.client = Client(api_key=self.api_key) if self.api_key else None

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
        trace_data = {
            "execution_id": execution_id,
            "prompt": prompt,
            "system_prompt": system_prompt,
            "response": str(response),
            "model": model,
            "metadata": metadata or {},
        }

        # If LangSmith is configured, send trace
        if self.client:
            try:
                # This would use LangSmith's tracing API
                # For now, just return trace data
                pass
            except Exception:
                pass  # Fail silently if tracing fails

        return trace_data

