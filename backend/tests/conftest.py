"""Pytest configuration and shared fixtures."""

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from uuid import uuid4

from src.models.schemas import (
    Person,
    RoleProfile,
    Relationship,
    Interaction,
    MessageOriginal,
    MessageTranslation,
    PersonCreate,
    RoleProfileCreate,
    RelationshipCreate,
    InteractionCreate,
    MessageOriginalCreate,
    MessageTranslationCreate,
)
from src.repositories import (
    PersonRepository,
    RoleProfileRepository,
    RelationshipRepository,
    InteractionRepository,
    MessageOriginalRepository,
    MessageTranslationRepository,
)


@pytest.fixture(scope="function")
def db_session():
    """Create a database session for testing."""
    # Use in-memory SQLite for testing
    from sqlalchemy import event
    from sqlalchemy.dialects.postgresql import JSONB
    from sqlalchemy.dialects.sqlite import JSON as SQLiteJSON
    from sqlalchemy.dialects import registry
    
    # Patch SQLite TypeCompiler to handle JSONB and ARRAY by converting them
    from sqlalchemy.dialects.sqlite.base import SQLiteTypeCompiler
    from sqlalchemy import ARRAY as SQLAlchemyARRAY
    from sqlalchemy.types import Text
    
    # Store original methods if they exist
    original_visit_jsonb = getattr(SQLiteTypeCompiler, 'visit_JSONB', None)
    original_visit_array = getattr(SQLiteTypeCompiler, 'visit_ARRAY', None)
    
    # Monkey patch TypeCompiler to convert JSONB to JSON
    def visit_jsonb(self, type_, **kw):
        return self.visit_JSON(SQLiteJSON(), **kw)
    
    # Monkey patch TypeCompiler to convert ARRAY to TEXT (for SQLite)
    def visit_array(self, type_, **kw):
        # For SQLite, store arrays as JSON text
        return self.visit_JSON(SQLiteJSON(), **kw)
    
    SQLiteTypeCompiler.visit_JSONB = visit_jsonb
    SQLiteTypeCompiler.visit_ARRAY = visit_array
    
    from src.db.session import Base as DBBase
    
    # Import all models so their metadata is registered
    from src.models.db import (  # noqa: F401
        Person,
        RoleProfile,
        Relationship,
        RelationshipRoleProfile,
        Interaction,
        MessageOriginal,
        MessageTranslation,
        MediaAsset,
        EmbeddingDocument,
        RelationshipMetrics,
        RelationshipAlert,
    )
    
    # Create engine with SQLite
    engine = create_engine("sqlite:///:memory:", echo=False)
    
    # Enable foreign key constraints
    @event.listens_for(engine, "connect")
    def set_sqlite_pragma(dbapi_conn, connection_record):
        cursor = dbapi_conn.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()
    
    try:
        DBBase.metadata.create_all(engine)
        SessionLocal = sessionmaker(bind=engine)
        session = SessionLocal()
        
        try:
            yield session
        finally:
            session.close()
            DBBase.metadata.drop_all(engine)
    finally:
        # Restore original methods if they existed
        from sqlalchemy.dialects.sqlite.base import SQLiteTypeCompiler
        if original_visit_jsonb is not None:
            SQLiteTypeCompiler.visit_JSONB = original_visit_jsonb
        elif hasattr(SQLiteTypeCompiler, 'visit_JSONB'):
            delattr(SQLiteTypeCompiler, 'visit_JSONB')
        
        if original_visit_array is not None:
            SQLiteTypeCompiler.visit_ARRAY = original_visit_array
        elif hasattr(SQLiteTypeCompiler, 'visit_ARRAY'):
            delattr(SQLiteTypeCompiler, 'visit_ARRAY')


@pytest.fixture
def sample_person(db_session):
    """Create a sample person for testing."""
    person_repo = PersonRepository(db_session)
    person_create = PersonCreate(
        name="Test Person",
        email=f"test-{uuid4()}@example.com",
    )
    person = person_repo.create_from_schema(person_create)
    return person


@pytest.fixture
def sample_role_profile(db_session, sample_person):
    """Create a sample role profile for testing."""
    role_repo = RoleProfileRepository(db_session)
    role_create = RoleProfileCreate(
        person_id=sample_person.id,
        domain="timeless_love",
        role_name="parent",
        role_metadata={"age": 40, "communication_style": "caring"},
    )
    role = role_repo.create_from_schema(role_create)
    return role


@pytest.fixture
def sample_relationship(db_session):
    """Create a sample relationship for testing."""
    rel_repo = RelationshipRepository(db_session)
    rel_create = RelationshipCreate(
        domain="timeless_love",
        name="Test Relationship",
        relationship_metadata={"type": "parent-child"},
    )
    relationship = rel_repo.create_from_schema(rel_create)
    return relationship


@pytest.fixture
def sample_interaction(db_session, sample_relationship, sample_role_profile):
    """Create a sample interaction for testing."""
    interaction_repo = InteractionRepository(db_session)
    interaction_create = InteractionCreate(
        relationship_id=sample_relationship.id,
        from_role_profile_id=sample_role_profile.id,
        to_role_profile_id=sample_role_profile.id,  # Self-interaction for simplicity
        interaction_type="message",
        interaction_metadata={"type": "message"},
    )
    interaction = interaction_repo.create_from_schema(interaction_create)
    return interaction


@pytest.fixture
def sample_message_original(db_session, sample_interaction):
    """Create a sample original message for testing."""
    message_repo = MessageOriginalRepository(db_session)
    message_create = MessageOriginalCreate(
        interaction_id=sample_interaction.id,
        content="Hello, this is a test message.",
        content_type="text",
        metadata={"sentiment": "neutral"},
    )
    message = message_repo.create_from_schema(message_create)
    return message


@pytest.fixture
def sample_message_translation(db_session, sample_message_original, sample_role_profile):
    """Create a sample translation for testing."""
    translation_repo = MessageTranslationRepository(db_session)
    translation_create = MessageTranslationCreate(
        message_original_id=sample_message_original.id,
        to_role_profile_id=sample_role_profile.id,
        translated_content="Hello, this is a translated test message.",
        translation_metadata={"confidence_score": 0.9},
    )
    translation = translation_repo.create_from_schema(translation_create)
    return translation

