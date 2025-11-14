"""Generate and store embeddings."""

from typing import Optional
from uuid import UUID

import openai
from sqlalchemy.orm import Session

from ...models.schemas import EmbeddingDocumentCreate, MessageOriginal, MessageTranslation
from ...repositories import EmbeddingDocumentRepository


class EmbeddingService:
    """Service for generating and storing embeddings."""

    def __init__(
        self,
        db: Session,
        api_key: Optional[str] = None,
        model: str = "text-embedding-3-small",
    ):
        """Initialize embedding service.

        Args:
            db: Database session
            api_key: OpenAI API key (from env if None)
            model: Embedding model to use
        """
        import os

        self.db = db
        self.api_key = api_key or os.getenv("OPENAI_API_KEY")
        if not self.api_key:
            raise ValueError("OpenAI API key must be provided via parameter or OPENAI_API_KEY env var")

        self.client = openai.OpenAI(api_key=self.api_key)
        self.model = model
        self.embedding_repo = EmbeddingDocumentRepository(db)

    def generate_embedding(self, text: str) -> list[float]:
        """Generate embedding for text.

        Args:
            text: Text to embed

        Returns:
            Embedding vector
        """
        response = self.client.embeddings.create(model=self.model, input=text)
        return response.data[0].embedding

    def create_embedding_document(
        self,
        source_type: str,
        source_id: UUID,
        content: str,
        metadata: Optional[dict] = None,
    ):
        """Create embedding document for a source.

        Args:
            source_type: Source type (e.g., "message_original", "message_translation")
            source_id: Source entity ID
            content: Content to embed
            metadata: Additional metadata

        Returns:
            Created EmbeddingDocument
        """
        # Generate embedding
        embedding_vector = self.generate_embedding(content)

        # Create embedding document
        embedding_create = EmbeddingDocumentCreate(
            source_type=source_type,
            source_id=source_id,
            content=content,
            embedding_model=self.model,
            embedding_vector=embedding_vector,
            metadata=metadata or {},
        )

        return self.embedding_repo.create_from_schema(embedding_create)

    def index_message_original(self, message_original: MessageOriginal):
        """Index a message original.

        Args:
            message_original: Message original to index

        Returns:
            Created EmbeddingDocument
        """
        return self.create_embedding_document(
            source_type="message_original",
            source_id=message_original.id,
            content=message_original.content,
            metadata=message_original.metadata,
        )

    def index_message_translation(self, message_translation: MessageTranslation):
        """Index a message translation.

        Args:
            message_translation: Message translation to index

        Returns:
            Created EmbeddingDocument
        """
        return self.create_embedding_document(
            source_type="message_translation",
            source_id=message_translation.id,
            content=message_translation.content,
            metadata=message_translation.translation_metadata,
        )

