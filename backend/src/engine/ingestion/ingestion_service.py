"""Main ingestion orchestrator."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ...repositories import MediaAssetRepository, MessageOriginalRepository
from .media_processor import MediaProcessor
from .text_processor import TextProcessor
from .validators import IngestionInput, InputValidator


class IngestionService:
    """Main service for ingesting raw content and storing as immutable MessageOriginal."""

    def __init__(
        self,
        db: Session,
        media_processor: Optional[MediaProcessor] = None,
    ):
        """Initialize ingestion service.

        Args:
            db: Database session
            media_processor: Media processor instance (created if None)
        """
        self.db = db
        self.message_repo = MessageOriginalRepository(db)
        self.media_repo = MediaAssetRepository(db)
        self.text_processor = TextProcessor()
        self.media_processor = media_processor or MediaProcessor()
        self.validator = InputValidator()

    def ingest(self, ingestion_input: IngestionInput) -> dict:
        """Ingest raw input and store as immutable MessageOriginal and MediaAssets.

        Args:
            ingestion_input: Complete ingestion input

        Returns:
            Dictionary with created message_original and media_assets
        """
        # Validate input
        validated_input = self.validator.validate_ingestion_input(ingestion_input)

        # Process and store text if provided
        message_original = None
        if validated_input.text_input:
            message_create = self.text_processor.process_text_input(
                validated_input.text_input,
                str(validated_input.interaction_id),
                validated_input.metadata,
            )
            message_original = self.message_repo.create_from_schema(message_create)

        # Process and store media if provided
        media_assets = []
        for media_input in validated_input.media_inputs:
            media_create = self.media_processor.upload_media(
                media_input, validated_input.interaction_id, validated_input.metadata
            )
            media_asset = self.media_repo.create_from_schema(media_create)
            media_assets.append(media_asset)

        return {
            "message_original": message_original,
            "media_assets": media_assets,
        }

    def ingest_text(
        self,
        interaction_id: UUID,
        content: str,
        content_type: str = "text/plain",
        language_code: Optional[str] = None,
        metadata: Optional[dict] = None,
    ):
        """Convenience method to ingest text only.

        Args:
            interaction_id: Interaction ID
            content: Text content
            content_type: Content MIME type
            language_code: Language code
            metadata: Additional metadata

        Returns:
            Created MessageOriginal
        """
        from .validators import RawTextInput

        text_input = RawTextInput(
            content=content, content_type=content_type, language_code=language_code, metadata=metadata or {}
        )
        ingestion_input = IngestionInput(
            interaction_id=interaction_id, text_input=text_input, metadata=metadata or {}
        )
        result = self.ingest(ingestion_input)
        return result["message_original"]

