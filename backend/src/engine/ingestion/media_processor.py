"""Handle media uploads to S3."""

import os
from datetime import datetime
from typing import Optional
from uuid import UUID, uuid4

import boto3
from botocore.exceptions import ClientError

from ..ingestion.validators import MediaInput
from ...models.schemas import MediaAssetCreate


class MediaProcessor:
    """Processes media files and uploads to S3."""

    def __init__(
        self,
        aws_access_key_id: Optional[str] = None,
        aws_secret_access_key: Optional[str] = None,
        aws_region: str = "us-east-1",
        bucket_name: Optional[str] = None,
    ):
        """Initialize media processor with S3 configuration.

        Args:
            aws_access_key_id: AWS access key ID (from env if None)
            aws_secret_access_key: AWS secret access key (from env if None)
            aws_region: AWS region
            bucket_name: S3 bucket name (from env if None)
        """
        self.aws_access_key_id = aws_access_key_id or os.getenv("AWS_ACCESS_KEY_ID")
        self.aws_secret_access_key = aws_secret_access_key or os.getenv("AWS_SECRET_ACCESS_KEY")
        self.aws_region = aws_region or os.getenv("AWS_REGION", "us-east-1")
        self.bucket_name = bucket_name or os.getenv("S3_BUCKET_NAME")

        if not self.bucket_name:
            raise ValueError("S3 bucket name must be provided via parameter or S3_BUCKET_NAME env var")

        # Initialize S3 client
        self.s3_client = boto3.client(
            "s3",
            aws_access_key_id=self.aws_access_key_id,
            aws_secret_access_key=self.aws_secret_access_key,
            region_name=self.aws_region,
        )

    def _determine_media_type(self, mime_type: str) -> str:
        """Determine media type from MIME type."""
        if mime_type.startswith("image/"):
            return "image"
        elif mime_type.startswith("video/"):
            return "video"
        elif mime_type.startswith("audio/"):
            return "audio"
        elif mime_type == "application/pdf":
            return "document"
        else:
            return "other"

    def _generate_storage_key(self, interaction_id: UUID, filename: str) -> str:
        """Generate S3 storage key for media file."""
        file_id = uuid4()
        timestamp = datetime.utcnow().strftime("%Y/%m/%d")
        extension = os.path.splitext(filename)[1] or ""
        return f"interactions/{interaction_id}/{timestamp}/{file_id}{extension}"

    def upload_media(
        self, media_input: MediaInput, interaction_id: UUID, metadata: Optional[dict] = None
    ) -> MediaAssetCreate:
        """Upload media to S3 and return MediaAssetCreate schema.

        Args:
            media_input: Media input to upload
            interaction_id: Interaction ID
            metadata: Additional metadata to merge

        Returns:
            MediaAssetCreate schema ready for storage
        """
        # Generate storage key
        storage_key = self._generate_storage_key(interaction_id, media_input.filename)

        # Upload to S3
        try:
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=storage_key,
                Body=media_input.file_data,
                ContentType=media_input.mime_type,
                Metadata={
                    "original_filename": media_input.filename,
                    "uploaded_at": datetime.utcnow().isoformat(),
                },
            )
        except ClientError as e:
            raise RuntimeError(f"Failed to upload media to S3: {str(e)}") from e

        # Determine media type
        media_type = self._determine_media_type(media_input.mime_type)

        # Merge metadata
        final_metadata = media_input.metadata.copy() if media_input.metadata else {}
        if metadata:
            final_metadata.update(metadata)
        final_metadata["original_filename"] = media_input.filename

        return MediaAssetCreate(
            interaction_id=interaction_id,
            storage_key=storage_key,
            storage_bucket=self.bucket_name,
            media_type=media_type,
            mime_type=media_input.mime_type,
            file_size_bytes=len(media_input.file_data),
            metadata=final_metadata,
        )

