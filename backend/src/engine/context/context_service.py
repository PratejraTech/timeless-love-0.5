"""Main context orchestrator."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...models.schemas import MessageOriginal, RoleProfile
from .emotional_pattern_analyzer import EmotionalPatternAnalyzer
from .historical_retriever import HistoricalRetriever
from .relationship_state_tracker import RelationshipStateTracker
from .role_context_retriever import RoleContextRetriever


class ContextService:
    """Main service for retrieving context for translation."""

    def __init__(self, db: Session):
        """Initialize context service.

        Args:
            db: Database session
        """
        self.db = db
        self.role_retriever = RoleContextRetriever(db)
        self.historical_retriever = HistoricalRetriever(db)
        self.emotional_analyzer = EmotionalPatternAnalyzer(db)
        self.relationship_tracker = RelationshipStateTracker(db)

    def get_translation_context(
        self,
        message_original: MessageOriginal,
        from_role: RoleProfile,
        to_role: RoleProfile,
        relationship_id: UUID,
        interaction_id: Optional[UUID] = None,
    ) -> dict:
        """Get comprehensive context for translation.

        Args:
            message_original: Original message
            from_role: From role profile
            to_role: To role profile
            relationship_id: Relationship ID
            interaction_id: Interaction ID (optional)

        Returns:
            Dictionary with comprehensive translation context
        """
        # Get role context
        from_role_context = self.role_retriever.get_role_context(from_role)
        to_role_context = self.role_retriever.get_role_context(to_role)
        from_role_preferences = self.role_retriever.get_role_preferences(from_role)
        to_role_preferences = self.role_retriever.get_role_preferences(to_role)

        # Get historical context
        conversation_context = self.historical_retriever.get_conversation_context(
            relationship_id, current_interaction_id=interaction_id, limit=5
        )

        # Get emotional context
        emotional_context = self.emotional_analyzer.get_emotional_context(
            relationship_id, current_message_metadata=message_original.metadata
        )

        # Get relationship state
        relationship_context = self.relationship_tracker.get_relationship_context(
            relationship_id
        )

        # Combine all context
        context = {
            "from_role": {
                **from_role_context,
                "preferences": from_role_preferences,
            },
            "to_role": {
                **to_role_context,
                "preferences": to_role_preferences,
            },
            "conversation": conversation_context,
            "emotional": emotional_context,
            "relationship": relationship_context,
            "message": {
                "id": str(message_original.id),
                "content_type": message_original.content_type,
                "language_code": message_original.language_code,
                "metadata": message_original.metadata or {},
            },
        }

        return context

