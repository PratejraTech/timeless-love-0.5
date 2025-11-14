"""Short-term memory services for per-relationship history and per-role communication signatures."""

from datetime import datetime, timedelta
from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...models.schemas import Interaction, MessageOriginal, RoleProfile
from ...repositories import (
    InteractionRepository,
    MessageOriginalRepository,
    MessageTranslationRepository,
    RoleProfileRepository,
)


class ShortTermMemory:
    """Short-term memory service for relationship history and role signatures."""

    def __init__(self, db: Session):
        """Initialize short-term memory service.

        Args:
            db: Database session
        """
        self.db = db
        self.interaction_repo = InteractionRepository(db)
        self.message_repo = MessageOriginalRepository(db)
        self.translation_repo = MessageTranslationRepository(db)
        self.role_repo = RoleProfileRepository(db)

    def get_relationship_history(
        self,
        relationship_id: UUID,
        days: Optional[int] = None,
        interaction_count: Optional[int] = None,
    ) -> dict:
        """Retrieve recent interactions, messages, and context for a relationship.

        Args:
            relationship_id: Relationship ID
            days: Number of days to look back (if None, uses interaction_count)
            interaction_count: Number of recent interactions to retrieve (if None, uses days)

        Returns:
            Dictionary with relationship history
        """
        # Get interactions based on criteria
        if days is not None:
            cutoff_date = datetime.utcnow() - timedelta(days=days)
            interactions = self.interaction_repo.get_by_relationship(
                relationship_id, skip=0, limit=1000
            )
            interactions = [
                i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
            ]
        else:
            limit = interaction_count or 10
            interactions = self.interaction_repo.get_by_relationship(
                relationship_id, skip=0, limit=limit
            )

        # Get messages for interactions
        all_messages = []
        for interaction in interactions:
            messages = self.message_repo.get_by_interaction(interaction.id)
            all_messages.extend(messages)

        # Sort by creation time (most recent first)
        all_messages.sort(key=lambda m: m.created_at, reverse=True)

        return {
            "relationship_id": str(relationship_id),
            "interactions": [
                {
                    "id": str(i.id),
                    "from_role_id": str(i.from_role_profile_id),
                    "to_role_id": str(i.to_role_profile_id),
                    "created_at": i.created_at.isoformat(),
                }
                for i in interactions
            ],
            "messages": [
                {
                    "id": str(m.id),
                    "interaction_id": str(m.interaction_id),
                    "content": m.content,
                    "content_type": m.content_type,
                    "created_at": m.created_at.isoformat(),
                }
                for m in all_messages
            ],
            "message_count": len(all_messages),
            "interaction_count": len(interactions),
        }

    def get_recent_interactions(
        self,
        relationship_id: UUID,
        days: int = 7,
    ) -> list[Interaction]:
        """Get recent interactions within time window.

        Args:
            relationship_id: Relationship ID
            days: Number of days to look back

        Returns:
            List of recent interactions
        """
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=1000
        )
        return [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

    def get_conversation_context(
        self,
        relationship_id: UUID,
        current_interaction_id: Optional[UUID] = None,
        limit: int = 5,
    ) -> dict:
        """Get conversation context for translation.

        Args:
            relationship_id: Relationship ID
            current_interaction_id: Current interaction ID to exclude
            limit: Number of recent messages to include

        Returns:
            Dictionary with conversation context
        """
        recent_interactions = self.get_recent_interactions(relationship_id, days=30)

        # Filter out current interaction if specified
        if current_interaction_id:
            recent_interactions = [
                i
                for i in recent_interactions
                if i.id != current_interaction_id
            ]

        # Get messages for these interactions
        all_messages = []
        for interaction in recent_interactions[:limit * 2]:  # Get more interactions to ensure enough messages
            messages = self.message_repo.get_by_interaction(interaction.id)
            all_messages.extend(messages)

        # Sort and limit
        all_messages.sort(key=lambda m: m.created_at, reverse=True)
        all_messages = all_messages[:limit]

        return {
            "recent_messages": [
                {
                    "id": str(m.id),
                    "content": m.content[:200],  # Truncate for context
                    "created_at": m.created_at.isoformat(),
                    "interaction_id": str(m.interaction_id),
                }
                for m in all_messages
            ],
            "message_count": len(all_messages),
        }

    def get_role_communication_signature(
        self,
        role_profile: RoleProfile,
        relationship_id: Optional[UUID] = None,
        days: int = 30,
    ) -> dict:
        """Analyze communication patterns for a specific role.

        Args:
            role_profile: Role profile to analyze
            relationship_id: Optional relationship ID to filter by
            days: Number of days to analyze

        Returns:
            Dictionary with communication signature
        """
        # Get interactions where this role is the sender
        interactions = []
        if relationship_id:
            interactions = self.interaction_repo.get_by_relationship(
                relationship_id, skip=0, limit=1000
            )
            interactions = [i for i in interactions if i.from_role_profile_id == role_profile.id]
        else:
            # Get all interactions for this role across all relationships
            all_interactions = self.interaction_repo.get_by_relationship(
                UUID(int=0), skip=0, limit=10000  # Placeholder - would need get_by_role method
            )
            interactions = [i for i in all_interactions if i.from_role_profile_id == role_profile.id]

        # Filter by date
        cutoff_date = datetime.utcnow() - timedelta(days=days)
        interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        # Get messages
        all_messages = []
        for interaction in interactions:
            messages = self.message_repo.get_by_interaction(interaction.id)
            all_messages.extend(messages)

        # Analyze patterns
        if not all_messages:
            return {
                "role_id": str(role_profile.id),
                "role_name": role_profile.role_name,
                "message_count": 0,
                "signature": {
                    "average_message_length": 0,
                    "message_frequency_per_day": 0,
                    "preferred_communication_times": [],
                },
            }

        # Calculate average message length
        avg_length = sum(len(m.content) for m in all_messages) / len(all_messages)

        # Calculate message frequency
        days_span = (datetime.utcnow() - all_messages[-1].created_at.replace(tzinfo=None)).days + 1
        frequency = len(all_messages) / days_span if days_span > 0 else 0

        # Extract communication style from role metadata
        role_metadata = role_profile.role_metadata or {}

        return {
            "role_id": str(role_profile.id),
            "role_name": role_profile.role_name,
            "message_count": len(all_messages),
            "signature": {
                "average_message_length": round(avg_length, 2),
                "message_frequency_per_day": round(frequency, 2),
                "preferred_communication_times": self._extract_communication_times(all_messages),
                "communication_style": role_metadata.get("communication_style"),
                "formality_level": role_metadata.get("formality_level"),
            },
        }

    def extract_role_style(
        self,
        role_profile: RoleProfile,
        relationship_id: Optional[UUID] = None,
    ) -> dict:
        """Extract communication style, formality, tone preferences.

        Args:
            role_profile: Role profile to analyze
            relationship_id: Optional relationship ID to filter by

        Returns:
            Dictionary with role style characteristics
        """
        signature = self.get_role_communication_signature(role_profile, relationship_id)
        role_metadata = role_profile.role_metadata or {}

        # Analyze message patterns for style indicators
        interactions = []
        if relationship_id:
            interactions = self.interaction_repo.get_by_relationship(
                relationship_id, skip=0, limit=100
            )
            interactions = [i for i in interactions if i.from_role_profile_id == role_profile.id]

        messages = []
        for interaction in interactions:
            msgs = self.message_repo.get_by_interaction(interaction.id)
            messages.extend(msgs)

        # Extract style from metadata and messages
        style = {
            "formality": role_metadata.get("formality_level", "neutral"),
            "directness": role_metadata.get("directness_level", "neutral"),
            "tone_preference": role_metadata.get("preferred_tone", "neutral"),
            "communication_style": role_metadata.get("communication_style", "balanced"),
        }

        # Analyze message content for style patterns
        if messages:
            avg_length = sum(len(m.content) for m in messages) / len(messages)
            style["average_message_length"] = round(avg_length, 2)

            # Simple heuristics for style detection
            long_messages = [m for m in messages if len(m.content) > 200]
            style["tends_to_long_form"] = len(long_messages) > len(messages) * 0.3

        return style

    def analyze_role_patterns(
        self,
        role_profile: RoleProfile,
        relationship_id: Optional[UUID] = None,
        days: int = 30,
    ) -> dict:
        """Analyze message length, frequency, emotional patterns per role.

        Args:
            role_profile: Role profile to analyze
            relationship_id: Optional relationship ID to filter by
            days: Number of days to analyze

        Returns:
            Dictionary with role patterns
        """
        signature = self.get_role_communication_signature(role_profile, relationship_id, days)

        # Get messages for emotional pattern analysis
        interactions = []
        if relationship_id:
            interactions = self.interaction_repo.get_by_relationship(
                relationship_id, skip=0, limit=1000
            )
            interactions = [i for i in interactions if i.from_role_profile_id == role_profile.id]

        cutoff_date = datetime.utcnow() - timedelta(days=days)
        interactions = [
            i for i in interactions if i.created_at.replace(tzinfo=None) >= cutoff_date
        ]

        messages = []
        for interaction in interactions:
            msgs = self.message_repo.get_by_interaction(interaction.id)
            messages.extend(msgs)

        # Analyze emotional patterns from message metadata
        emotional_patterns = []
        for message in messages:
            metadata = message.metadata or {}
            if "sentiment" in metadata:
                emotional_patterns.append(metadata["sentiment"])

        return {
            "role_id": str(role_profile.id),
            "role_name": role_profile.role_name,
            "patterns": {
                "message_length": {
                    "average": signature["signature"]["average_message_length"],
                    "min": min((len(m.content) for m in messages), default=0),
                    "max": max((len(m.content) for m in messages), default=0),
                },
                "frequency": {
                    "messages_per_day": signature["signature"]["message_frequency_per_day"],
                    "total_messages": len(messages),
                },
                "emotional_patterns": {
                    "sentiments": emotional_patterns,
                    "sentiment_distribution": self._count_sentiments(emotional_patterns),
                },
            },
        }

    def _extract_communication_times(self, messages: list[MessageOriginal]) -> list[str]:
        """Extract preferred communication times from messages.

        Args:
            messages: List of messages

        Returns:
            List of hour ranges (e.g., ["morning", "afternoon"])
        """
        if not messages:
            return []

        hours = [m.created_at.hour for m in messages]
        hour_ranges = {
            "morning": sum(1 for h in hours if 6 <= h < 12),
            "afternoon": sum(1 for h in hours if 12 <= h < 18),
            "evening": sum(1 for h in hours if 18 <= h < 22),
            "night": sum(1 for h in hours if 22 <= h or h < 6),
        }

        # Return top 2 time periods
        sorted_ranges = sorted(hour_ranges.items(), key=lambda x: x[1], reverse=True)
        return [period for period, count in sorted_ranges[:2] if count > 0]

    def _count_sentiments(self, sentiments: list[str]) -> dict:
        """Count sentiment distribution.

        Args:
            sentiments: List of sentiment strings

        Returns:
            Dictionary with sentiment counts
        """
        counts = {}
        for sentiment in sentiments:
            counts[sentiment] = counts.get(sentiment, 0) + 1
        return counts

