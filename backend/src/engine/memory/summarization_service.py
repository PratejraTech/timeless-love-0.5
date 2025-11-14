"""Long-term summarization service."""

from datetime import datetime
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from ...models.schemas import Relationship
from ...repositories import InteractionRepository, MessageOriginalRepository, RelationshipRepository
from ..translation import LLMClient


class RelationshipSummaryOutput(BaseModel):
    """Structured output for relationship summaries."""

    main_themes: list[str] = Field(default_factory=list, description="Main themes and topics")
    communication_patterns: str = Field(..., description="Communication patterns summary")
    emotional_tone: str = Field(..., description="Emotional tone summary")
    key_moments: list[str] = Field(default_factory=list, description="Key moments or changes")
    summary: str = Field(..., description="Overall summary")


class SummarizationService:
    """Service for long-term summarization of relationships."""

    def __init__(self, db: Session, llm_client: Optional[LLMClient] = None):
        """Initialize summarization service.

        Args:
            db: Database session
            llm_client: LLM client (created if None)
        """
        self.db = db
        self.llm_client = llm_client or LLMClient()
        self.interaction_repo = InteractionRepository(db)
        self.message_repo = MessageOriginalRepository(db)
        self.relationship_repo = RelationshipRepository(db)

    def summarize_relationship_period(
        self,
        relationship_id: UUID,
        period_start: Optional[str] = None,
        period_end: Optional[str] = None,
    ) -> dict:
        """Summarize a relationship over a time period using structured output.

        Args:
            relationship_id: Relationship ID
            period_start: Period start (ISO format)
            period_end: Period end (ISO format)

        Returns:
            Summary dictionary with structured fields
        """
        # Get interactions in period
        interactions = self.interaction_repo.get_by_relationship(relationship_id, skip=0, limit=1000)

        # Filter by date if specified
        if period_start:
            start_date = datetime.fromisoformat(period_start.replace("Z", "+00:00"))
            interactions = [
                i for i in interactions if i.created_at.replace(tzinfo=None) >= start_date
            ]
        if period_end:
            end_date = datetime.fromisoformat(period_end.replace("Z", "+00:00"))
            interactions = [
                i for i in interactions if i.created_at.replace(tzinfo=None) <= end_date
            ]

        # Get messages
        all_messages = []
        for interaction in interactions:
            messages = self.message_repo.get_by_interaction(interaction.id)
            all_messages.extend(messages)

        # Generate summary using LLM with structured output
        if all_messages:
            content_summary = "\n".join([m.content[:200] for m in all_messages[:50]])  # Limit for context

            system_prompt = """You are a relationship summarization system. Summarize the communication patterns, themes, and emotional tone over the given period.
Return a structured summary with main themes, communication patterns, emotional tone, key moments, and overall summary."""

            prompt = f"""Summarize the following relationship communications:

{content_summary}

Provide a structured summary with:
1. Main themes and topics (list of 5-10 short phrases)
2. Communication patterns (1-2 paragraphs)
3. Emotional tone (1 paragraph)
4. Key moments or changes (list of 3-7 moments)
5. Overall summary (1-2 paragraphs)"""

            try:
                # Use structured output
                summary_output = self.llm_client.generate_structured(
                    prompt=prompt,
                    system_prompt=system_prompt,
                    response_schema=RelationshipSummaryOutput,
                )

                # Store summary in relationship metadata
                self._store_summary(relationship_id, summary_output, period_start, period_end)

                return {
                    "relationship_id": str(relationship_id),
                    "period_start": period_start,
                    "period_end": period_end,
                    "message_count": len(all_messages),
                    "main_themes": summary_output.main_themes,
                    "communication_patterns": summary_output.communication_patterns,
                    "emotional_tone": summary_output.emotional_tone,
                    "key_moments": summary_output.key_moments,
                    "summary": summary_output.summary,
                }
            except Exception:
                # Fallback to simple summary
                return self._generate_simple_summary(all_messages, relationship_id, period_start, period_end)

        return {
            "relationship_id": str(relationship_id),
            "period_start": period_start,
            "period_end": period_end,
            "message_count": 0,
            "summary": "No messages to summarize",
        }

    def get_relationship_summary(
        self,
        relationship_id: UUID,
        period_key: Optional[str] = None,
    ) -> Optional[dict]:
        """Retrieve stored relationship summary.

        Args:
            relationship_id: Relationship ID
            period_key: Optional period key (e.g., "last_30_days", "last_7_days")

        Returns:
            Stored summary dictionary or None
        """
        relationship = self.relationship_repo.get(relationship_id)
        if not relationship:
            return None

        metadata = relationship.relationship_metadata or {}
        summaries = metadata.get("summaries", {})

        if period_key:
            return summaries.get(period_key)

        # Return most recent summary
        if summaries:
            # Get latest summary
            latest_key = max(summaries.keys(), key=lambda k: summaries[k].get("created_at", ""))
            return summaries[latest_key]

        return None

    def update_relationship_summary(
        self,
        relationship_id: UUID,
        summary_data: dict,
        period_key: str,
    ) -> dict:
        """Update relationship summary incrementally.

        Args:
            relationship_id: Relationship ID
            summary_data: Summary data dictionary
            period_key: Period key (e.g., "last_30_days")

        Returns:
            Updated summary dictionary
        """
        relationship = self.relationship_repo.get(relationship_id)
        if not relationship:
            return summary_data

        metadata = relationship.relationship_metadata or {}
        summaries = metadata.get("summaries", {})

        # Update summary
        summaries[period_key] = {
            **summary_data,
            "updated_at": datetime.utcnow().isoformat(),
        }

        # Update relationship metadata
        metadata["summaries"] = summaries

        # Update relationship (would need update method in repository)
        # For now, just return the summary data
        return summaries[period_key]

    def _store_summary(
        self,
        relationship_id: UUID,
        summary_output: RelationshipSummaryOutput,
        period_start: Optional[str],
        period_end: Optional[str],
    ) -> None:
        """Store summary in relationship metadata.

        Args:
            relationship_id: Relationship ID
            summary_output: Summary output model
            period_start: Period start
            period_end: Period end
        """
        # Create period key
        period_key = f"{period_start}_{period_end}" if period_start and period_end else "default"

        summary_data = {
            "main_themes": summary_output.main_themes,
            "communication_patterns": summary_output.communication_patterns,
            "emotional_tone": summary_output.emotional_tone,
            "key_moments": summary_output.key_moments,
            "summary": summary_output.summary,
            "created_at": datetime.utcnow().isoformat(),
        }

        # Store in relationship metadata (would need update method)
        # For now, this is a placeholder
        self.update_relationship_summary(relationship_id, summary_data, period_key)

    def _generate_simple_summary(
        self,
        messages: list,
        relationship_id: UUID,
        period_start: Optional[str],
        period_end: Optional[str],
    ) -> dict:
        """Generate simple summary as fallback.

        Args:
            messages: List of messages
            relationship_id: Relationship ID
            period_start: Period start
            period_end: Period end

        Returns:
            Simple summary dictionary
        """
        try:
            content_summary = "\n".join([m.content[:200] for m in messages[:20]])

            system_prompt = """You are a relationship summarization system. Summarize the communication patterns, themes, and emotional tone over the given period."""

            prompt = f"""Summarize the following relationship communications:

{content_summary}

Provide a summary of:
1. Main themes and topics
2. Communication patterns
3. Emotional tone
4. Key moments or changes"""

            summary_text = self.llm_client.generate_text(
                prompt=prompt, system_prompt=system_prompt
            )

            return {
                "relationship_id": str(relationship_id),
                "period_start": period_start,
                "period_end": period_end,
                "message_count": len(messages),
                "summary": summary_text,
            }
        except Exception:
            return {
                "relationship_id": str(relationship_id),
                "period_start": period_start,
                "period_end": period_end,
                "message_count": len(messages),
                "summary": "Unable to generate summary",
            }
