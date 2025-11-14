"""Media asset repository."""

from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ..models.db import MediaAsset as MediaAssetDB
from ..models.schemas import MediaAsset, MediaAssetCreate, MediaAssetUpdate
from .base import BaseRepository


class MediaAssetRepository(BaseRepository[MediaAsset, MediaAssetDB]):
    """Repository for MediaAsset entities."""

    def __init__(self, db: Session):
        """Initialize media asset repository."""
        super().__init__(db, MediaAssetDB, MediaAsset)

    def get_by_interaction(self, interaction_id: UUID) -> list[MediaAsset]:
        """Get media assets by interaction ID."""
        db_objs = (
            self.db.query(MediaAssetDB)
            .filter(MediaAssetDB.interaction_id == interaction_id)
            .order_by(MediaAssetDB.created_at.asc())
            .all()
        )
        return [MediaAsset.model_validate(obj) for obj in db_objs]

    def get_by_storage_key(self, storage_bucket: str, storage_key: str) -> Optional[MediaAsset]:
        """Get media asset by storage location."""
        db_obj = (
            self.db.query(MediaAssetDB)
            .filter(MediaAssetDB.storage_bucket == storage_bucket, MediaAssetDB.storage_key == storage_key)
            .first()
        )
        if db_obj is None:
            return None
        return MediaAsset.model_validate(db_obj)

    def create_from_schema(self, obj_in: MediaAssetCreate) -> MediaAsset:
        """Create a new media asset from MediaAssetCreate schema."""
        db_obj = MediaAssetDB(**obj_in.model_dump())
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return MediaAsset.model_validate(db_obj)

    def update_from_schema(self, id: UUID, obj_in: MediaAssetUpdate) -> Optional[MediaAsset]:
        """Update a media asset from MediaAssetUpdate schema."""
        db_obj = self.db.query(MediaAssetDB).filter(MediaAssetDB.id == id).first()
        if db_obj is None:
            return None
        update_data = obj_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        self.db.commit()
        self.db.refresh(db_obj)
        return MediaAsset.model_validate(db_obj)

