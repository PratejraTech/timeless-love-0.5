"""Graph state schema (Pydantic)."""

import json
from datetime import datetime
from typing import Any, Optional
from uuid import UUID

from pydantic import BaseModel, Field

from ...models.schemas import (
    Interaction,
    MessageOriginal,
    MessageTranslation,
    Relationship,
    RoleProfile,
)


class TranslationState(BaseModel):
    """State schema for translation graph execution."""

    # Input
    interaction_id: Optional[UUID] = Field(None, description="Interaction ID")
    message_original_id: Optional[UUID] = Field(None, description="Message original ID")
    from_role_id: Optional[UUID] = Field(None, description="From role profile ID")
    to_role_id: Optional[UUID] = Field(None, description="To role profile ID")
    relationship_id: Optional[UUID] = Field(None, description="Relationship ID")

    # Classification
    domain: Optional[str] = Field(None, description="Detected domain")
    from_role: Optional[RoleProfile] = Field(None, description="From role profile")
    to_role: Optional[RoleProfile] = Field(None, description="To role profile")
    direction: Optional[str] = Field(None, description="Translation direction")
    schema_config: Optional[dict] = Field(None, description="Schema configuration")

    # Context
    context: Optional[dict] = Field(None, description="Translation context")
    context_bundle: Optional[dict] = Field(None, description="Structured context object")

    # Translation schemas
    translation_input_model: Optional[BaseModel] = Field(
        None, description="Pydantic model for LLM input"
    )
    translation_output_model: Optional[BaseModel] = Field(
        None, description="Pydantic model for LLM output"
    )

    # LLM response
    llm_response: Optional[dict] = Field(None, description="Raw LLM response metadata")

    # Translation results
    message_original: Optional[MessageOriginal] = Field(None, description="Original message")
    translation: Optional[MessageTranslation] = Field(
        None, description="Generated translation (deprecated, use translation_result)"
    )
    translation_result: Optional[MessageTranslation] = Field(
        None, description="Generated translation result"
    )

    # Metadata
    interaction: Optional[Interaction] = Field(None, description="Interaction object")
    relationship: Optional[Relationship] = Field(None, description="Relationship object")

    # Insights and metrics
    metrics_updates: list[dict] = Field(
        default_factory=list, description="List of metric updates for insights"
    )

    # Safety and validation
    safety_results: Optional[dict] = Field(None, description="Safety validation results")
    should_retry: bool = Field(False, description="Flag for retry logic")
    should_escalate: bool = Field(False, description="Flag for safety escalation")
    retry_count: int = Field(0, description="Counter for retries")
    current_model: Optional[str] = Field(None, description="Current LLM model being used")

    # Errors
    error: Optional[str] = Field(None, description="Error message if any")
    error_step: Optional[str] = Field(None, description="Step where error occurred")

    # Execution metadata
    execution_id: Optional[str] = Field(None, description="Execution ID for tracing")
    step_history: list[str] = Field(default_factory=list, description="Execution step history")

    class Config:
        """Pydantic configuration."""

        arbitrary_types_allowed = True

    def to_json(self) -> dict:
        """Convert state to JSON-serializable dict.

        Returns:
            Dictionary representation of state that is JSON-serializable
        """
        state_dict = {}

        # Convert all fields, handling special types
        for key, value in self.model_dump().items():
            if value is None:
                state_dict[key] = None
            elif isinstance(value, UUID):
                state_dict[key] = str(value)
            elif isinstance(value, datetime):
                state_dict[key] = value.isoformat()
            elif isinstance(value, BaseModel):
                state_dict[key] = value.model_dump(mode="json")
            elif isinstance(value, list):
                state_dict[key] = [
                    (
                        item.model_dump(mode="json")
                        if isinstance(item, BaseModel)
                        else str(item)
                        if isinstance(item, UUID)
                        else item.isoformat()
                        if isinstance(item, datetime)
                        else item
                    )
                    for item in value
                ]
            elif isinstance(value, dict):
                state_dict[key] = {
                    k: (
                        v.model_dump(mode="json")
                        if isinstance(v, BaseModel)
                        else str(v)
                        if isinstance(v, UUID)
                        else v.isoformat()
                        if isinstance(v, datetime)
                        else v
                    )
                    for k, v in value.items()
                }
            else:
                state_dict[key] = value

        return state_dict

    @classmethod
    def from_json(cls, data: dict) -> "TranslationState":
        """Reconstruct state from JSON-serializable dict.

        Args:
            data: Dictionary representation of state

        Returns:
            TranslationState instance
        """
        # This is a simplified version - in practice, you'd need to handle
        # reconstruction of nested Pydantic models properly
        # For now, this works for basic reconstruction
        return cls(**data)

    def inspect(self) -> str:
        """Return human-readable state summary for debugging.

        Returns:
            Human-readable string summary of state
        """
        lines = [
            f"TranslationState (execution_id: {self.execution_id})",
            f"  Step History: {' → '.join(self.step_history) if self.step_history else 'None'}",
            f"  Domain: {self.domain or 'Not determined'}",
            f"  Direction: {self.direction or 'Not determined'}",
            f"  From Role: {self.from_role.role_name if self.from_role else 'Not set'}",
            f"  To Role: {self.to_role.role_name if self.to_role else 'Not set'}",
            f"  Message Original: {'Set' if self.message_original else 'Not set'}",
            f"  Translation Result: {'Set' if self.translation_result else 'Not set'}",
            f"  Context Bundle: {'Set' if self.context_bundle else 'Not set'}",
            f"  Translation Input Model: {'Set' if self.translation_input_model else 'Not set'}",
            f"  Translation Output Model: {'Set' if self.translation_output_model else 'Not set'}",
            f"  Current Model: {self.current_model or 'Not set'}",
            f"  Retry Count: {self.retry_count}",
            f"  Should Retry: {self.should_retry}",
            f"  Should Escalate: {self.should_escalate}",
        ]

        if self.error:
            lines.append(f"  ERROR: {self.error} (at step: {self.error_step})")

        if self.safety_results:
            lines.append(f"  Safety Results: {json.dumps(self.safety_results, indent=4, default=str)}")

        return "\n".join(lines)

