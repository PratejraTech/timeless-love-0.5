"""Person database model."""

from sqlalchemy import Column, String, Text
from sqlalchemy.orm import relationship

from .base import BaseModel


class Person(BaseModel):
    """Person table - represents a human being, domain-free."""

    __tablename__ = "persons"

    name = Column(String(255), nullable=False, index=True)
    email = Column(String(255), nullable=True, unique=True, index=True)
    extra_metadata = Column("metadata", Text, nullable=False, server_default="{}")

    # Relationships
    role_profiles = relationship("RoleProfile", back_populates="person", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        """String representation."""
        return f"<Person(id={self.id}, name={self.name})>"

