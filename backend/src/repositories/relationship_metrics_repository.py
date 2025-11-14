"""Relationship metrics repository."""

from datetime import datetime
from typing import Optional
from uuid import UUID

from sqlalchemy.orm import Session

from ..models.db import RelationshipMetrics as RelationshipMetricsDB
from ..models.schemas import RelationshipMetrics, RelationshipMetricsCreate, RelationshipMetricsUpdate
from .base import BaseRepository


class RelationshipMetricsRepository(BaseRepository[RelationshipMetrics, RelationshipMetricsDB]):
    """Repository for RelationshipMetrics entities."""

    def __init__(self, db: Session):
        """Initialize relationship metrics repository."""
        super().__init__(db, RelationshipMetricsDB, RelationshipMetrics)

    def get_by_relationship(self, relationship_id: UUID, skip: int = 0, limit: int = 100) -> list[RelationshipMetrics]:
        """Get metrics by relationship ID."""
        db_objs = (
            self.db.query(RelationshipMetricsDB)
            .filter(RelationshipMetricsDB.relationship_id == relationship_id)
            .order_by(RelationshipMetricsDB.period_start.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )
        return [RelationshipMetrics.model_validate(obj) for obj in db_objs]

    def get_by_metric_type(
        self, relationship_id: UUID, metric_type: str, skip: int = 0, limit: int = 100
    ) -> list[RelationshipMetrics]:
        """Get metrics by relationship ID and metric type."""
        db_objs = (
            self.db.query(RelationshipMetricsDB)
            .filter(
                RelationshipMetricsDB.relationship_id == relationship_id,
                RelationshipMetricsDB.metric_type == metric_type,
            )
            .order_by(RelationshipMetricsDB.period_start.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )
        return [RelationshipMetrics.model_validate(obj) for obj in db_objs]

    def create_from_schema(self, obj_in: RelationshipMetricsCreate) -> RelationshipMetrics:
        """Create a new metric from RelationshipMetricsCreate schema."""
        db_obj = RelationshipMetricsDB(**obj_in.model_dump())
        self.db.add(db_obj)
        self.db.commit()
        self.db.refresh(db_obj)
        return RelationshipMetrics.model_validate(db_obj)

    def update_from_schema(self, id: UUID, obj_in: RelationshipMetricsUpdate) -> Optional[RelationshipMetrics]:
        """Update a metric from RelationshipMetricsUpdate schema."""
        db_obj = self.db.query(RelationshipMetricsDB).filter(RelationshipMetricsDB.id == id).first()
        if db_obj is None:
            return None
        update_data = obj_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        self.db.commit()
        self.db.refresh(db_obj)
        return RelationshipMetrics.model_validate(db_obj)

