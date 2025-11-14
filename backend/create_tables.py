#!/usr/bin/env python3
"""Script to create database tables."""

from src.db.session import engine, Base
from src.models.db import (
    Person, RoleProfile, Relationship, Interaction,
    MessageOriginal, MessageTranslation, MediaAsset,
    EmbeddingDocument, RelationshipMetrics, RelationshipAlert
)

def create_tables():
    """Create all database tables."""
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("Tables created successfully!")

if __name__ == "__main__":
    create_tables()