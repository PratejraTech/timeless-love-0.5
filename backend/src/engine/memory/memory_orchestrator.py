"""Memory orchestrator for coordinating all memory services."""

from datetime import datetime
from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...models.schemas import MessageOriginal, MessageTranslation, Relationship
from ...repositories import RoleProfileRepository
from ..translation import TranslationOutputModel
from .derived_memory import DerivedMemory
from .embedding_service import EmbeddingService
from .relationship_evolution_tracker import RelationshipEvolutionTracker
from .semantic_indexer import SemanticIndexer
from .short_term_memory import ShortTermMemory
from .summarization_service import SummarizationService
from .temporal_clusterer import TemporalClusterer


class MemoryOrchestrator:
    """Orchestrates all memory services (short-term, long-term, derived)."""

    def __init__(self, db: Session):
        """Initialize memory orchestrator.

        Args:
            db: Database session
        """
        self.db = db
        self.short_term_memory = ShortTermMemory(db)
        self.semantic_indexer = SemanticIndexer(db)
        self.summarization_service = SummarizationService(db)
        self.temporal_clusterer = TemporalClusterer(db)
        self.derived_memory = DerivedMemory(db)
        self.evolution_tracker = RelationshipEvolutionTracker(db)
        self.embedding_service = EmbeddingService(db)
        self.role_repo = RoleProfileRepository(db)

    def update_memory(
        self,
        relationship_id: UUID,
        message_original: MessageOriginal,
        translation_result: Optional[MessageTranslation] = None,
    ) -> dict:
        """Update all memory layers when new message arrives.

        Args:
            relationship_id: Relationship ID
            message_original: New original message
            translation_result: Optional translation result

        Returns:
            Dictionary with update results
        """
        update_results = {
            "relationship_id": str(relationship_id),
            "message_id": str(message_original.id),
            "updates": {},
        }

        try:
            # Update short-term memory (automatically updated through queries)

            # Update long-term memory (embeddings)
            try:
                # Index message for semantic search
                indexed_count = self.semantic_indexer.index_relationship_messages(relationship_id)
                update_results["updates"]["embeddings"] = {
                    "status": "success",
                    "indexed_count": indexed_count,
                }
            except Exception as e:
                update_results["updates"]["embeddings"] = {
                    "status": "error",
                    "error": str(e),
                }

            # Update derived memory (themes, topics, intentions)
            try:
                # Extract themes and topics (async/background process)
                # For now, just mark as triggered
                update_results["updates"]["derived_memory"] = {
                    "status": "triggered",
                    "note": "Background processing",
                }
            except Exception as e:
                update_results["updates"]["derived_memory"] = {
                    "status": "error",
                    "error": str(e),
                }

        except Exception as e:
            update_results["error"] = str(e)

        return update_results

    def retrieve_context(
        self,
        relationship_id: UUID,
        role_id: Optional[UUID] = None,
        limit: int = 5,
    ) -> dict:
        """Retrieve relevant context from all memory layers.

        Args:
            relationship_id: Relationship ID
            role_id: Optional role ID to filter by
            limit: Number of context items to retrieve

        Returns:
            Dictionary with context from all memory layers
        """
        context = {
            "relationship_id": str(relationship_id),
            "short_term": {},
            "long_term": {},
            "derived": {},
        }

        try:
            # Short-term memory: recent history
            history = self.short_term_memory.get_relationship_history(
                relationship_id, interaction_count=limit
            )
            context["short_term"]["history"] = history

            # Short-term memory: conversation context
            conversation_context = self.short_term_memory.get_conversation_context(
                relationship_id, limit=limit
            )
            context["short_term"]["conversation_context"] = conversation_context

            # Long-term memory: semantic search (if query provided)
            # Would need query embedding to search
            context["long_term"]["semantic_search"] = {
                "note": "Requires query embedding",
            }

            # Long-term memory: relationship summary
            summary = self.summarization_service.get_relationship_summary(relationship_id)
            if summary:
                context["long_term"]["summary"] = summary

            # Long-term memory: temporal clusters
            clusters = self.temporal_clusterer.cluster_by_time_periods(
                relationship_id, period_type="daily"
            )
            context["long_term"]["temporal_clusters"] = clusters[:limit]

            # Derived memory: themes and topics
            themes = self.derived_memory.extract_themes(relationship_id, period_days=30)
            topics = self.derived_memory.extract_topics(relationship_id, period_days=30)
            context["derived"]["themes"] = themes
            context["derived"]["topics"] = topics

            # Derived memory: recurring intentions
            intentions = self.derived_memory.detect_recurring_intentions(
                relationship_id, period_days=30
            )
            context["derived"]["recurring_intentions"] = intentions

            # Derived memory: unresolved issues
            issues = self.derived_memory.get_active_issues(relationship_id, period_days=30)
            context["derived"]["active_issues"] = issues

            # Derived memory: emotional trajectory
            trajectory = self.derived_memory.calculate_emotional_trajectory(
                relationship_id, period_days=30
            )
            context["derived"]["emotional_trajectory"] = trajectory

        except Exception as e:
            context["error"] = str(e)

        return context

    def personalize_translation(
        self,
        relationship_id: UUID,
        from_role_id: UUID,
        to_role_id: UUID,
        message_original: MessageOriginal,
    ) -> dict:
        """Use memory to personalize translation.

        Args:
            relationship_id: Relationship ID
            from_role_id: From role ID
            to_role_id: To role ID
            message_original: Original message

        Returns:
            Dictionary with personalization data
        """
        personalization = {
            "relationship_id": str(relationship_id),
            "from_role_id": str(from_role_id),
            "to_role_id": str(to_role_id),
            "personalization_data": {},
        }

        try:
            # Get role communication signatures
            from_role = self.role_repo.get(from_role_id)
            to_role = self.role_repo.get(to_role_id)

            if from_role:
                from_signature = self.short_term_memory.get_role_communication_signature(
                    from_role, relationship_id
                )
                personalization["personalization_data"]["from_role_signature"] = from_signature

            if to_role:
                to_signature = self.short_term_memory.get_role_communication_signature(
                    to_role, relationship_id
                )
                personalization["personalization_data"]["to_role_signature"] = to_signature

            # Get recent context
            conversation_context = self.short_term_memory.get_conversation_context(
                relationship_id, limit=5
            )
            personalization["personalization_data"]["conversation_context"] = conversation_context

            # Get recurring themes and topics
            themes = self.derived_memory.extract_themes(relationship_id, period_days=30)
            personalization["personalization_data"]["recurring_themes"] = themes

            # Get emotional trajectory
            trajectory = self.derived_memory.calculate_emotional_trajectory(
                relationship_id, period_days=30
            )
            personalization["personalization_data"]["emotional_trajectory"] = trajectory

        except Exception as e:
            personalization["error"] = str(e)

        return personalization

    def detect_anomalies(
        self,
        relationship_id: UUID,
        period_days: int = 30,
    ) -> dict:
        """Use memory patterns to detect anomalies.

        Args:
            relationship_id: Relationship ID
            period_days: Number of days to analyze

        Returns:
            Dictionary with detected anomalies
        """
        anomalies = {
            "relationship_id": str(relationship_id),
            "anomalies": [],
        }

        try:
            # Get baseline patterns
            history = self.short_term_memory.get_relationship_history(
                relationship_id, days=period_days
            )
            trajectory = self.derived_memory.calculate_emotional_trajectory(
                relationship_id, period_days=period_days
            )

            # Detect communication frequency anomalies
            baseline_frequency = history.get("interaction_count", 0) / period_days
            recent_interactions = self.short_term_memory.get_recent_interactions(
                relationship_id, days=7
            )
            recent_frequency = len(recent_interactions) / 7

            if recent_frequency < baseline_frequency * 0.5:
                anomalies["anomalies"].append(
                    {
                        "type": "low_communication_frequency",
                        "severity": "medium",
                        "description": f"Communication frequency dropped from {baseline_frequency:.2f} to {recent_frequency:.2f} interactions per day",
                    }
                )
            elif recent_frequency > baseline_frequency * 2:
                anomalies["anomalies"].append(
                    {
                        "type": "high_communication_frequency",
                        "severity": "low",
                        "description": f"Communication frequency increased from {baseline_frequency:.2f} to {recent_frequency:.2f} interactions per day",
                    }
                )

            # Detect emotional shifts
            shifts = self.derived_memory.detect_emotional_shifts(relationship_id, period_days=7)
            if shifts:
                large_shifts = [s for s in shifts if s.get("magnitude", 0) >= 5]
                if large_shifts:
                    anomalies["anomalies"].append(
                        {
                            "type": "emotional_shift",
                            "severity": "high",
                            "description": f"Detected {len(large_shifts)} significant emotional shifts",
                            "shifts": large_shifts,
                        }
                    )

            # Detect unresolved issues escalation
            active_issues = self.derived_memory.get_active_issues(relationship_id, period_days=30)
            if len(active_issues) >= 5:
                anomalies["anomalies"].append(
                    {
                        "type": "multiple_unresolved_issues",
                        "severity": "high",
                        "description": f"Detected {len(active_issues)} active unresolved issues",
                        "issues": active_issues,
                    }
                )

        except Exception as e:
            anomalies["error"] = str(e)

        return anomalies

