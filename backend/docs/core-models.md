# Core Data Models

This document describes the 10 core data entities that form the universal ontology for the bidirectional relational translation engine.

## Overview

All core entities are implemented as:
- **Pydantic v2 schemas** (`src/models/schemas/`) - for validation and type safety
- **SQLAlchemy models** (`src/models/db/`) - for database persistence
- **Repository classes** (`src/repositories/`) - for data access

## Entity Relationships

```
Person
  └── RoleProfile (many)
        └── Relationship (many-to-many via RelationshipRoleProfile)
              ├── Interaction (many)
              │     ├── MessageOriginal (many, immutable)
              │     │     └── MessageTranslation (many)
              │     └── MediaAsset (many)
              ├── RelationshipMetrics (many)
              └── RelationshipAlert (many)

EmbeddingDocument (references various source types)
```

## 1. Person

**Purpose**: Represents a human being, domain-free.

**Key Fields**:
- `id` (UUID): Unique identifier
- `name` (str): Full name
- `email` (str, optional): Email address (unique)
- `metadata` (dict): Domain-free metadata dictionary
- `created_at`, `updated_at`: Timestamps

**Relationships**:
- Has many `RoleProfile` instances

**Immutability**: No - can be updated

**Schemas**:
- `Person`: Complete schema with all fields
- `PersonCreate`: For creating new persons
- `PersonUpdate`: For updating existing persons

## 2. RoleProfile

**Purpose**: A person acting in a specific role within a specific domain.

**Key Fields**:
- `id` (UUID): Unique identifier
- `person_id` (UUID): Reference to Person
- `domain` (str): Domain identifier (e.g., "timeless_love")
- `role_name` (str): Name of the role (e.g., "partner", "mentor")
- `role_metadata` (dict): Role-specific metadata
- `created_at`, `updated_at`: Timestamps

**Relationships**:
- Belongs to one `Person`
- Belongs to many `Relationship` instances (via `RelationshipRoleProfile`)
- Can be `from_role_profile` or `to_role_profile` in many `Interaction` instances

**Immutability**: No - can be updated

**Schemas**:
- `RoleProfile`: Complete schema
- `RoleProfileCreate`: For creating new role profiles
- `RoleProfileUpdate`: For updating existing role profiles

## 3. Relationship

**Purpose**: Multi-member, multi-role container that governs how context flows.

**Key Fields**:
- `id` (UUID): Unique identifier
- `domain` (str): Domain identifier
- `name` (str, optional): Optional relationship name
- `relationship_metadata` (dict): Relationship-specific metadata
- `created_at`, `updated_at`: Timestamps

**Relationships**:
- Has many `RoleProfile` instances (many-to-many via `RelationshipRoleProfile`)
- Has many `Interaction` instances
- Has many `RelationshipMetrics` instances
- Has many `RelationshipAlert` instances

**Immutability**: No - can be updated

**Schemas**:
- `Relationship`: Complete schema
- `RelationshipCreate`: For creating new relationships
- `RelationshipUpdate`: For updating existing relationships

## 4. Interaction

**Purpose**: A single communication event between roles.

**Key Fields**:
- `id` (UUID): Unique identifier
- `relationship_id` (UUID): Reference to Relationship
- `from_role_profile_id` (UUID): Role profile that initiated the interaction
- `to_role_profile_id` (UUID): Role profile that receives the interaction
- `interaction_type` (str): Type of interaction (e.g., "message", "call")
- `interaction_metadata` (dict): Interaction-specific metadata
- `created_at`, `updated_at`: Timestamps

**Relationships**:
- Belongs to one `Relationship`
- Has one `from_role_profile` (RoleProfile)
- Has one `to_role_profile` (RoleProfile)
- Has many `MessageOriginal` instances
- Has many `MediaAsset` instances

**Immutability**: No - can be updated

**Schemas**:
- `Interaction`: Complete schema
- `InteractionCreate`: For creating new interactions
- `InteractionUpdate`: For updating existing interactions

## 5. MessageOriginal

**Purpose**: Immutable canonical communication content.

**Key Fields**:
- `id` (UUID): Unique identifier
- `interaction_id` (UUID): Reference to Interaction
- `content` (str): The original message content
- `content_type` (str): Content MIME type (default: "text")
- `language_code` (str, optional): ISO 639-1 language code
- `metadata` (dict): Message-specific metadata
- `created_at`: Creation timestamp (immutable)

**Relationships**:
- Belongs to one `Interaction`
- Has many `MessageTranslation` instances
- Can have many `EmbeddingDocument` instances

**Immutability**: **Yes - immutable after creation** (frozen Pydantic model, no update method)

**Schemas**:
- `MessageOriginal`: Complete schema (frozen)
- `MessageOriginalCreate`: For creating new original messages

## 6. MessageTranslation

**Purpose**: Generated role-appropriate representation of an original message.

**Key Fields**:
- `id` (UUID): Unique identifier
- `message_original_id` (UUID): Reference to MessageOriginal
- `to_role_profile_id` (UUID): Role profile for whom this translation is intended
- `content` (str): The translated message content
- `content_type` (str): Content MIME type (default: "text")
- `language_code` (str, optional): ISO 639-1 language code
- `translation_metadata` (dict): Translation-specific metadata (model, version, confidence, etc.)
- `created_at`, `updated_at`: Timestamps

**Relationships**:
- Belongs to one `MessageOriginal`
- Belongs to one `to_role_profile` (RoleProfile)
- Can have many `EmbeddingDocument` instances

**Immutability**: No - can be updated (though typically append-only in practice)

**Schemas**:
- `MessageTranslation`: Complete schema
- `MessageTranslationCreate`: For creating new translations

## 7. MediaAsset

**Purpose**: Images/audio/video associated with interactions.

**Key Fields**:
- `id` (UUID): Unique identifier
- `interaction_id` (UUID): Reference to Interaction
- `storage_key` (str): S3 storage key/path
- `storage_bucket` (str): S3 bucket name
- `media_type` (str): Media type (image, audio, video, document)
- `mime_type` (str): MIME type (e.g., "image/jpeg")
- `file_size_bytes` (int, optional): File size in bytes
- `width` (int, optional): Width in pixels (for images/video)
- `height` (int, optional): Height in pixels (for images/video)
- `duration_seconds` (float, optional): Duration in seconds (for audio/video)
- `metadata` (dict): Media-specific metadata
- `created_at`, `updated_at`: Timestamps

**Relationships**:
- Belongs to one `Interaction`

**Immutability**: No - can be updated

**Schemas**:
- `MediaAsset`: Complete schema
- `MediaAssetCreate`: For creating new media assets
- `MediaAssetUpdate`: For updating existing media assets

## 8. EmbeddingDocument

**Purpose**: Semantic index entries for retrieval, summarization, and pattern recognition.

**Key Fields**:
- `id` (UUID): Unique identifier
- `source_type` (str): Source type (e.g., "message_original", "message_translation")
- `source_id` (UUID): ID of the source entity
- `content` (str): Text content to be embedded
- `embedding_model` (str): Model used for embedding (e.g., "text-embedding-3-small")
- `embedding_vector` (list[float]): The embedding vector
- `metadata` (dict): Document-specific metadata
- `created_at`, `updated_at`: Timestamps

**Relationships**:
- Polymorphic reference to various source types (MessageOriginal, MessageTranslation, etc.)

**Immutability**: No - can be updated

**Schemas**:
- `EmbeddingDocument`: Complete schema
- `EmbeddingDocumentCreate`: For creating new embedding documents
- `EmbeddingDocumentUpdate`: For updating existing embedding documents

## 9. RelationshipMetrics

**Purpose**: Aggregation layer for relationship health, intensity, and patterns.

**Key Fields**:
- `id` (UUID): Unique identifier
- `relationship_id` (UUID): Reference to Relationship
- `metric_type` (str): Type of metric (e.g., "communication_frequency", "sentiment_score")
- `metric_value` (float): Numeric value of the metric
- `metric_unit` (str, optional): Unit of measurement
- `period_start` (datetime): Start of the measurement period
- `period_end` (datetime): End of the measurement period
- `metadata` (dict): Metric-specific metadata
- `created_at`, `updated_at`: Timestamps

**Relationships**:
- Belongs to one `Relationship`

**Immutability**: No - can be updated

**Schemas**:
- `RelationshipMetrics`: Complete schema
- `RelationshipMetricsCreate`: For creating new metrics
- `RelationshipMetricsUpdate`: For updating existing metrics

## 10. RelationshipAlert

**Purpose**: Structural anomaly or risk indicators derived from patterns in communication.

**Key Fields**:
- `id` (UUID): Unique identifier
- `relationship_id` (UUID): Reference to Relationship
- `alert_type` (str): Type of alert (e.g., "communication_gap", "sentiment_drop")
- `severity` (enum): Severity level (low, medium, high, critical)
- `status` (enum): Current status (open, acknowledged, resolved, dismissed)
- `title` (str): Alert title
- `description` (str, optional): Detailed alert description
- `detected_at` (datetime): When the alert was detected
- `metadata` (dict): Alert-specific metadata
- `created_at`, `updated_at`: Timestamps

**Relationships**:
- Belongs to one `Relationship`

**Immutability**: No - can be updated

**Schemas**:
- `RelationshipAlert`: Complete schema
- `RelationshipAlertCreate`: For creating new alerts
- `RelationshipAlertUpdate`: For updating existing alerts

## Design Principles

1. **Immutability**: `MessageOriginal` is the only immutable entity, enforcing append-only pattern for original communications.

2. **Type Safety**: All IDs are UUIDs, all timestamps are timezone-aware, all schemas use Pydantic v2 with strict validation.

3. **Extensibility**: Domain-specific fields are stored in `*_metadata` JSONB columns, allowing domains to extend without schema changes.

4. **Auditability**: All entities track `created_at` and `updated_at` timestamps.

5. **Directionality**: Every translation is explicitly `RoleA → RoleB` via `from_role_profile_id` and `to_role_profile_id`.

6. **Context Layering**: Relationship-level context (Relationship), role-level context (RoleProfile), and interaction-level context (Interaction) are all supported.

## Usage Examples

### Creating a Person and Role Profile

```python
from src.repositories import PersonRepository, RoleProfileRepository
from src.models.schemas import PersonCreate, RoleProfileCreate

# Create person
person_repo = PersonRepository(db)
person = person_repo.create_from_schema(
    PersonCreate(name="Jane Doe", email="jane@example.com")
)

# Create role profile
role_repo = RoleProfileRepository(db)
role = role_repo.create_from_schema(
    RoleProfileCreate(
        person_id=person.id,
        domain="timeless_love",
        role_name="partner"
    )
)
```

### Creating an Interaction with Original Message

```python
from src.repositories import InteractionRepository, MessageOriginalRepository
from src.models.schemas import InteractionCreate, MessageOriginalCreate

# Create interaction
interaction_repo = InteractionRepository(db)
interaction = interaction_repo.create_from_schema(
    InteractionCreate(
        relationship_id=relationship.id,
        from_role_profile_id=from_role.id,
        to_role_profile_id=to_role.id,
        interaction_type="message"
    )
)

# Create immutable original message
message_repo = MessageOriginalRepository(db)
original = message_repo.create_from_schema(
    MessageOriginalCreate(
        interaction_id=interaction.id,
        content="I love you more than words can express.",
        content_type="text/plain",
        language_code="en"
    )
)
```

