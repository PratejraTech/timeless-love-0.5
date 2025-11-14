"""Index messages for retrieval."""

import math
from datetime import datetime
from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...repositories import (
    EmbeddingDocumentRepository,
    InteractionRepository,
    MessageOriginalRepository,
)
from .embedding_service import EmbeddingService


class SemanticIndexer:
    """Indexes messages semantically for retrieval."""

    def __init__(self, db: Session, embedding_service: Optional[EmbeddingService] = None):
        """Initialize semantic indexer.

        Args:
            db: Database session
            embedding_service: Embedding service instance (created if None)
        """
        self.db = db
        self.embedding_repo = EmbeddingDocumentRepository(db)
        self.message_repo = MessageOriginalRepository(db)
        self.interaction_repo = InteractionRepository(db)
        self.embedding_service = embedding_service or EmbeddingService(db)

    def search_similar_messages(
        self,
        query_embedding: list[float],
        relationship_id: Optional[UUID] = None,
        limit: int = 10,
    ) -> list[dict]:
        """Search for similar messages using embeddings.

        Args:
            query_embedding: Query embedding vector
            relationship_id: Optional filter by relationship
            limit: Maximum number of results

        Returns:
            List of similar message metadata with similarity scores
        """
        # Get all embedding documents
        # In a full implementation with pgvector, this would use vector similarity search
        # For now, use cosine similarity as fallback
        # Note: get_all() with limit might miss some, but for now we'll use a large limit
        all_embeddings = self.embedding_repo.get_all(skip=0, limit=10000)

        # Filter by relationship if specified
        if relationship_id:
            # Get message IDs for this relationship
            interactions = self.interaction_repo.get_by_relationship(
                relationship_id, skip=0, limit=1000
            )
            message_ids = set()
            for interaction in interactions:
                messages = self.message_repo.get_by_interaction(interaction.id)
                message_ids.update(str(m.id) for m in messages)

            # Filter embeddings by source_id
            all_embeddings = [
                e for e in all_embeddings if str(e.source_id) in message_ids
            ]

        # Calculate cosine similarity
        similarities = []
        for embedding_doc in all_embeddings:
            if embedding_doc.embedding_vector:
                similarity = self._cosine_similarity(query_embedding, embedding_doc.embedding_vector)
                similarities.append(
                    {
                        "embedding_id": str(embedding_doc.id),
                        "source_id": str(embedding_doc.source_id),
                        "source_type": embedding_doc.source_type,
                        "content": embedding_doc.content[:200],  # Truncate
                        "similarity": similarity,
                    }
                )

        # Sort by similarity (highest first) and limit
        similarities.sort(key=lambda x: x["similarity"], reverse=True)
        return similarities[:limit]

    def index_relationship_messages(self, relationship_id: UUID) -> int:
        """Index all messages in a relationship.

        Args:
            relationship_id: Relationship ID

        Returns:
            Number of messages indexed
        """
        # Get all interactions for this relationship
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=10000
        )

        indexed_count = 0

        # Index messages for each interaction
        for interaction in interactions:
            messages = self.message_repo.get_by_interaction(interaction.id)
            for message in messages:
                # Check if already indexed
                existing = self.embedding_repo.get_by_source(
                    source_type="message_original", source_id=message.id
                )
                if existing:  # Returns list, if not empty, already indexed
                    continue

                # Create embedding
                try:
                    self.embedding_service.index_message_original(message)
                    indexed_count += 1
                except Exception:
                    # Log error but continue
                    continue

        return indexed_count

    def update_embeddings(
        self,
        relationship_id: UUID,
        since_date: Optional[datetime] = None,
    ) -> int:
        """Update embeddings when new messages added.

        Args:
            relationship_id: Relationship ID
            since_date: Only update messages after this date (if None, checks all)

        Returns:
            Number of embeddings updated
        """
        # Get recent interactions
        interactions = self.interaction_repo.get_by_relationship(
            relationship_id, skip=0, limit=10000
        )

        if since_date:
            interactions = [
                i for i in interactions if i.created_at.replace(tzinfo=None) >= since_date
            ]

        updated_count = 0

        for interaction in interactions:
            messages = self.message_repo.get_by_interaction(interaction.id)
            for message in messages:
                # Check if already indexed
                existing = self.embedding_repo.get_by_source(
                    source_type="message_original", source_id=message.id
                )
                if not existing:
                    # Create new embedding
                    try:
                        self.embedding_service.index_message_original(message)
                        updated_count += 1
                    except Exception:
                        continue
                elif since_date and message.created_at.replace(tzinfo=None) >= since_date:
                    # Update existing embedding if message was updated
                    try:
                        # Delete old and create new (simplified approach)
                        if existing:
                            for emb in existing:
                                self.embedding_repo.delete(emb.id)
                        self.embedding_service.index_message_original(message)
                        updated_count += 1
                    except Exception:
                        continue

        return updated_count

    def _cosine_similarity(self, vec1: list[float], vec2: list[float]) -> float:
        """Calculate cosine similarity between two vectors.

        Args:
            vec1: First vector
            vec2: Second vector

        Returns:
            Cosine similarity score (0-1)
        """
        if len(vec1) != len(vec2):
            return 0.0

        dot_product = sum(a * b for a, b in zip(vec1, vec2))
        magnitude1 = math.sqrt(sum(a * a for a in vec1))
        magnitude2 = math.sqrt(sum(a * a for a in vec2))

        if magnitude1 == 0 or magnitude2 == 0:
            return 0.0

        return dot_product / (magnitude1 * magnitude2)

