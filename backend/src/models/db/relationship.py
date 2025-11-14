"""Relationship database model."""

from sqlalchemy import Column, ForeignKey, String, Text
from sqlalchemy.orm import relationship as sa_relationship

from .base import BaseModel


class Relationship(BaseModel):
    """Relationship table - multi-member, multi-role container."""

    __tablename__ = "relationships"

    domain = Column(String(100), nullable=False, index=True)
    name = Column(String(255), nullable=True)
    relationship_metadata = Column(Text, nullable=False, server_default="{}")

    # Relationships
    role_profiles = sa_relationship(
        "RelationshipRoleProfile",
        back_populates="relationship",
        cascade="all, delete-orphan",
    )
    interactions = sa_relationship("Interaction", back_populates="relationship", cascade="all, delete-orphan")
    metrics = sa_relationship("RelationshipMetrics", back_populates="relationship", cascade="all, delete-orphan")
    alerts = sa_relationship("RelationshipAlert", back_populates="relationship", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        """String representation."""
        return f"<Relationship(id={self.id}, domain={self.domain}, name={self.name})>"


class RelationshipRoleProfile(BaseModel):
    """Junction table for many-to-many relationship between relationships and role profiles."""

    __tablename__ = "relationship_role_profiles"

    relationship_id = Column(
        String(36),
        ForeignKey("relationships.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    role_profile_id = Column(
        String(36),
        ForeignKey("role_profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Relationships
    relationship = sa_relationship("Relationship", back_populates="role_profiles")
    role_profile = sa_relationship("RoleProfile", back_populates="relationship_role_profiles")

    def __repr__(self) -> str:
        """String representation."""
        return f"<RelationshipRoleProfile(relationship_id={self.relationship_id}, role_profile_id={self.role_profile_id})>"

