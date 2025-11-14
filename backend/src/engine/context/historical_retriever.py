"""Retrieve past communications."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...models.schemas import MessageOriginal, MessageTranslation
from ...repositories import (
    InteractionRepository,
    MessageOriginalRepository,
    MessageTranslationRepository,
)


class HistoricalRetriever:
    """Retrieves historical communication for context."""

    def __init__(self, db: Session):
        """Initialize historical retriever.

        Args:
            db: Database session
        """
        self.db = db
        self.interaction_repo = InteractionRepository(db)
        self.message_original_repo = MessageOriginalRepository(db)
        self.message_translation_repo = MessageTranslationRepository(db)

    def get_recent_messages(
        self,
        relationship_id: UUID,
        limit: int = 10,
        from_role_id: Optional[UUID] = None,
        to_role_id: Optional[UUID] = None,
    ) -> list[MessageOriginal]:
        """Get recent messages in a relationship.

        Args:
            relationship_id: Relationship ID
            limit: Maximum number of messages to retrieve
            from_role_id: Optional filter by from role
            to_role_id: Optional filter by to role

        Returns:
            List of recent MessageOriginal objects
        """
        # Get recent interactions
        interactions = self.interaction_repo.get_by_relationship(relationship_id, skip=0, limit=limit)

        # Filter by roles if specified
        if from_role_id:
            interactions = [i for i in interactions if i.from_role_profile_id == from_role_id]
        if to_role_id:
            interactions = [i for i in interactions if i.to_role_profile_id == to_role_id]

        # Get messages for these interactions
        all_messages = []
        for interaction in interactions[:limit]:
            messages = self.message_original_repo.get_by_interaction(interaction.id)
            all_messages.extend(messages)

        # Sort by creation time (most recent first) and limit
        all_messages.sort(key=lambda m: m.created_at, reverse=True)
        return all_messages[:limit]

    def get_recent_translations(
        self,
        message_original_id: UUID,
        to_role_id: Optional[UUID] = None,
        limit: int = 5,
    ) -> list[MessageTranslation]:
        """Get recent translations for a message original.

        Args:
            message_original_id: Original message ID
            to_role_id: Optional filter by to role
            limit: Maximum number of translations to retrieve

        Returns:
            List of recent MessageTranslation objects
        """
        # Get translations for this original message
        original = self.message_original_repo.get(message_original_id)
        if not original:
            return []

        # This would need a method in the repository to get by message_original_id
        # For now, return empty list as placeholder
        return []

    def get_conversation_context(
        self,
        relationship_id: UUID,
        current_interaction_id: Optional[UUID] = None,
        limit: int = 5,
    ) -> dict:
        """Get conversation context for a relationship.

        Args:
            relationship_id: Relationship ID
            current_interaction_id: Current interaction ID (to exclude)
            limit: Number of recent messages to include

        Returns:
            Dictionary with conversation context
        """
        recent_messages = self.get_recent_messages(relationship_id, limit=limit)

        # Filter out current interaction if specified
        if current_interaction_id:
            recent_messages = [
                m for m in recent_messages if str(m.interaction_id) != str(current_interaction_id)
            ]

        return {
            "recent_messages": [
                {
                    "id": str(m.id),
                    "content": m.content[:200],  # Truncate for context
                    "created_at": m.created_at.isoformat(),
                }
                for m in recent_messages
            ],
            "message_count": len(recent_messages),
        }

