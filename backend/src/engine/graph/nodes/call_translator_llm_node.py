"""Call translator LLM node for graph execution."""

from typing import Any

from sqlalchemy.orm import Session

from ....domains.base import DomainPlugin
from ....engine.translation import LLMClient
from ....engine.translation.prompt_builder import TranslationPromptBuilder
from ....engine.translation.schemas import TranslationOutputModel
from ..state import TranslationState


def create_call_translator_llm_node(
    db: Session,
    domain_plugins: dict[str, DomainPlugin],
    model: str = "gpt-4",
    fallback_models: list[str] = None,
) -> callable:
    """Create call translator LLM node with dependencies.

    Args:
        db: Database session
        domain_plugins: Domain plugins dictionary
        model: Primary LLM model to use
        fallback_models: List of fallback models if primary fails

    Returns:
        Call translator LLM node function
    """
    if fallback_models is None:
        fallback_models = ["gpt-3.5-turbo"]

    def call_translator_llm(state: TranslationState) -> dict[str, Any]:
        """Node for calling LLM translator.

        Args:
            state: Current graph state

        Returns:
            Updated state dictionary
        """
        if not state.translation_input_model:
            return {
                "error": "Translation input model not available",
                "error_step": "call_translator_llm",
                "step_history": state.step_history + ["call_translator_llm"],
            }

        if not state.domain:
            return {
                "error": "Domain not determined",
                "error_step": "call_translator_llm",
                "step_history": state.step_history + ["call_translator_llm"],
            }

        # Get domain plugin
        domain_plugin = domain_plugins.get(state.domain)
        if not domain_plugin:
            return {
                "error": f"Domain plugin not found for domain: {state.domain}",
                "error_step": "call_translator_llm",
                "step_history": state.step_history + ["call_translator_llm"],
            }

        # Determine which model to use
        current_model = state.current_model or model
        all_models = [current_model] + [
            m for m in fallback_models if m != current_model
        ]

        last_error = None
        for attempt_model in all_models:
            try:
                # Create prompt builder
                prompt_builder = TranslationPromptBuilder(domain_plugin=domain_plugin)

                # Build prompts with role information for direction detection
                system_prompt = prompt_builder.build_system_prompt(
                    from_role=state.from_role,
                    to_role=state.to_role,
                    direction=state.direction,
                )
                user_prompt = prompt_builder.build_user_prompt(state.translation_input_model)

                # Create LLM client
                llm_client = LLMClient(model=attempt_model)

                # Call LLM with structured output
                translation_output = llm_client.generate_structured(
                    prompt=user_prompt,
                    system_prompt=system_prompt,
                    response_schema=TranslationOutputModel,
                )

                # Store results
                return {
                    "translation_output_model": translation_output,
                    "llm_response": {
                        "model": attempt_model,
                        "status": "success",
                        "prompt_tokens": None,  # Would come from LLM response in full implementation
                        "completion_tokens": None,
                    },
                    "current_model": attempt_model,
                    "step_history": state.step_history + ["call_translator_llm"],
                }
            except Exception as e:
                last_error = str(e)
                # Try next model if available
                continue

        # All models failed
        return {
            "error": f"All LLM models failed. Last error: {last_error}",
            "error_step": "call_translator_llm",
            "step_history": state.step_history + ["call_translator_llm"],
        }

    return call_translator_llm

