# Database Schema Reference

This document describes the PostgreSQL database schema for the relational translation engine.

## Overview

The database uses PostgreSQL with SQLAlchemy ORM. All tables include:
- `id` (UUID, primary key)
- `created_at` (timestamp with timezone)
- `updated_at` (timestamp with timezone)

## Table Structure

### persons

Stores human beings, domain-free.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| name | VARCHAR(255) | NOT NULL, INDEX | Full name |
| email | VARCHAR(255) | UNIQUE, INDEX, NULLABLE | Email address |
| metadata | JSONB | NOT NULL, DEFAULT '{}' | Domain-free metadata |
| created_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Creation timestamp |
| updated_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Last update timestamp |

**Indexes**:
- Primary key on `id`
- Index on `name`
- Unique index on `email`
- Index on `created_at`
- Index on `updated_at`

### role_profiles

Stores person-role-domain mappings.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| person_id | UUID | FOREIGN KEY → persons.id, CASCADE DELETE | Reference to person |
| domain | VARCHAR(100) | NOT NULL, INDEX | Domain identifier |
| role_name | VARCHAR(100) | NOT NULL | Name of the role |
| role_metadata | JSONB | NOT NULL, DEFAULT '{}' | Role-specific metadata |
| created_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Creation timestamp |
| updated_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Last update timestamp |

**Indexes**:
- Primary key on `id`
- Index on `person_id`
- Index on `domain`
- Composite index on `(person_id, domain)`
- Index on `created_at`
- Index on `updated_at`

**Foreign Keys**:
- `person_id` → `persons.id` (ON DELETE CASCADE)

### relationships

Stores multi-member, multi-role containers.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| domain | VARCHAR(100) | NOT NULL, INDEX | Domain identifier |
| name | VARCHAR(255) | NULLABLE | Optional relationship name |
| relationship_metadata | JSONB | NOT NULL, DEFAULT '{}' | Relationship-specific metadata |
| created_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Creation timestamp |
| updated_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Last update timestamp |

**Indexes**:
- Primary key on `id`
- Index on `domain`
- Index on `created_at`
- Index on `updated_at`

### relationship_role_profiles

Junction table for many-to-many relationship between relationships and role profiles.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| relationship_id | UUID | FOREIGN KEY → relationships.id, CASCADE DELETE, INDEX | Reference to relationship |
| role_profile_id | UUID | FOREIGN KEY → role_profiles.id, CASCADE DELETE, INDEX | Reference to role profile |
| created_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Creation timestamp |
| updated_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Last update timestamp |

**Indexes**:
- Primary key on `id`
- Index on `relationship_id`
- Index on `role_profile_id`
- Index on `created_at`
- Index on `updated_at`

**Foreign Keys**:
- `relationship_id` → `relationships.id` (ON DELETE CASCADE)
- `role_profile_id` → `role_profiles.id` (ON DELETE CASCADE)

### interactions

Stores single communication events between roles.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| relationship_id | UUID | FOREIGN KEY → relationships.id, CASCADE DELETE, INDEX | Reference to relationship |
| from_role_profile_id | UUID | FOREIGN KEY → role_profiles.id, CASCADE DELETE, INDEX | Initiating role profile |
| to_role_profile_id | UUID | FOREIGN KEY → role_profiles.id, CASCADE DELETE, INDEX | Receiving role profile |
| interaction_type | VARCHAR(50) | NOT NULL, INDEX | Type of interaction |
| interaction_metadata | JSONB | NOT NULL, DEFAULT '{}' | Interaction-specific metadata |
| created_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Creation timestamp |
| updated_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Last update timestamp |

**Indexes**:
- Primary key on `id`
- Index on `relationship_id`
- Index on `from_role_profile_id`
- Index on `to_role_profile_id`
- Index on `interaction_type`
- Composite index on `(relationship_id, created_at)`
- Index on `created_at`
- Index on `updated_at`

**Foreign Keys**:
- `relationship_id` → `relationships.id` (ON DELETE CASCADE)
- `from_role_profile_id` → `role_profiles.id` (ON DELETE CASCADE)
- `to_role_profile_id` → `role_profiles.id` (ON DELETE CASCADE)

### messages_original

Stores immutable canonical communication content.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| interaction_id | UUID | FOREIGN KEY → interactions.id, CASCADE DELETE, INDEX | Reference to interaction |
| content | TEXT | NOT NULL | The original message content |
| content_type | VARCHAR(50) | NOT NULL, DEFAULT 'text' | Content MIME type |
| language_code | VARCHAR(10) | NULLABLE, INDEX | ISO 639-1 language code |
| metadata | JSONB | NOT NULL, DEFAULT '{}' | Message-specific metadata |
| created_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Creation timestamp (immutable) |

**Note**: This table does NOT have `updated_at` as messages are immutable after creation.

**Indexes**:
- Primary key on `id`
- Index on `interaction_id`
- Index on `language_code`
- Composite index on `(interaction_id, created_at)`
- Index on `created_at`

**Foreign Keys**:
- `interaction_id` → `interactions.id` (ON DELETE CASCADE)

### messages_translation

Stores generated role-appropriate representations.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| message_original_id | UUID | FOREIGN KEY → messages_original.id, CASCADE DELETE, INDEX | Reference to original message |
| to_role_profile_id | UUID | FOREIGN KEY → role_profiles.id, CASCADE DELETE, INDEX | Target role profile |
| content | TEXT | NOT NULL | The translated message content |
| content_type | VARCHAR(50) | NOT NULL, DEFAULT 'text' | Content MIME type |
| language_code | VARCHAR(10) | NULLABLE, INDEX | ISO 639-1 language code |
| translation_metadata | JSONB | NOT NULL, DEFAULT '{}' | Translation-specific metadata |
| created_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Creation timestamp |
| updated_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Last update timestamp |

**Indexes**:
- Primary key on `id`
- Index on `message_original_id`
- Index on `to_role_profile_id`
- Index on `language_code`
- Composite index on `(message_original_id, to_role_profile_id)`
- Composite index on `(to_role_profile_id, created_at)`
- Index on `created_at`
- Index on `updated_at`

**Foreign Keys**:
- `message_original_id` → `messages_original.id` (ON DELETE CASCADE)
- `to_role_profile_id` → `role_profiles.id` (ON DELETE CASCADE)

### media_assets

Stores images/audio/video associated with interactions.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| interaction_id | UUID | FOREIGN KEY → interactions.id, CASCADE DELETE, INDEX | Reference to interaction |
| storage_key | VARCHAR(512) | NOT NULL | S3 storage key/path |
| storage_bucket | VARCHAR(255) | NOT NULL | S3 bucket name |
| media_type | VARCHAR(50) | NOT NULL, INDEX | Media type |
| mime_type | VARCHAR(100) | NOT NULL | MIME type |
| file_size_bytes | INTEGER | NULLABLE | File size in bytes |
| width | INTEGER | NULLABLE | Width in pixels |
| height | INTEGER | NULLABLE | Height in pixels |
| duration_seconds | FLOAT | NULLABLE | Duration in seconds |
| metadata | JSONB | NOT NULL, DEFAULT '{}' | Media-specific metadata |
| created_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Creation timestamp |
| updated_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Last update timestamp |

**Indexes**:
- Primary key on `id`
- Index on `interaction_id`
- Index on `media_type`
- Composite index on `(storage_bucket, storage_key)`
- Composite index on `(interaction_id, created_at)`
- Index on `created_at`
- Index on `updated_at`

**Foreign Keys**:
- `interaction_id` → `interactions.id` (ON DELETE CASCADE)

### embedding_documents

Stores semantic index entries for retrieval and analysis.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| source_type | VARCHAR(50) | NOT NULL, INDEX | Source type |
| source_id | UUID | NOT NULL, INDEX | ID of the source entity |
| content | TEXT | NOT NULL | Text content to be embedded |
| embedding_model | VARCHAR(100) | NOT NULL, INDEX | Model used for embedding |
| embedding_vector | ARRAY[FLOAT] | NOT NULL | The embedding vector |
| metadata | JSONB | NOT NULL, DEFAULT '{}' | Document-specific metadata |
| created_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Creation timestamp |
| updated_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Last update timestamp |

**Indexes**:
- Primary key on `id`
- Index on `source_type`
- Index on `source_id`
- Index on `embedding_model`
- Composite index on `(source_type, source_id)`
- Composite index on `(embedding_model, created_at)`
- Index on `created_at`
- Index on `updated_at`

**Note**: `source_id` is a polymorphic reference - it can reference different table IDs based on `source_type`.

### relationship_metrics

Stores aggregation data for relationship health and patterns.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| relationship_id | UUID | FOREIGN KEY → relationships.id, CASCADE DELETE, INDEX | Reference to relationship |
| metric_type | VARCHAR(50) | NOT NULL, INDEX | Type of metric |
| metric_value | FLOAT | NOT NULL | Numeric value of the metric |
| metric_unit | VARCHAR(20) | NULLABLE | Unit of measurement |
| period_start | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Start of measurement period |
| period_end | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | End of measurement period |
| metadata | JSONB | NOT NULL, DEFAULT '{}' | Metric-specific metadata |
| created_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Creation timestamp |
| updated_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Last update timestamp |

**Indexes**:
- Primary key on `id`
- Index on `relationship_id`
- Index on `metric_type`
- Index on `period_start`
- Index on `period_end`
- Composite index on `(relationship_id, metric_type, period_start)`
- Index on `created_at`
- Index on `updated_at`

**Foreign Keys**:
- `relationship_id` → `relationships.id` (ON DELETE CASCADE)

### relationship_alerts

Stores structural anomaly or risk indicators.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | UUID | PRIMARY KEY | Unique identifier |
| relationship_id | UUID | FOREIGN KEY → relationships.id, CASCADE DELETE, INDEX | Reference to relationship |
| alert_type | VARCHAR(50) | NOT NULL, INDEX | Type of alert |
| severity | ENUM | NOT NULL, INDEX | Severity level (low, medium, high, critical) |
| status | ENUM | NOT NULL, DEFAULT 'open', INDEX | Status (open, acknowledged, resolved, dismissed) |
| title | VARCHAR(255) | NOT NULL | Alert title |
| description | TEXT | NULLABLE | Detailed alert description |
| detected_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | When the alert was detected |
| metadata | JSONB | NOT NULL, DEFAULT '{}' | Alert-specific metadata |
| created_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Creation timestamp |
| updated_at | TIMESTAMP WITH TIME ZONE | NOT NULL, INDEX | Last update timestamp |

**Indexes**:
- Primary key on `id`
- Index on `relationship_id`
- Index on `alert_type`
- Index on `severity`
- Index on `status`
- Index on `detected_at`
- Composite index on `(relationship_id, status, severity)`
- Composite index on `(relationship_id, detected_at)`
- Index on `created_at`
- Index on `updated_at`

**Foreign Keys**:
- `relationship_id` → `relationships.id` (ON DELETE CASCADE)

**Enums**:
- `alert_severity`: low, medium, high, critical
- `alert_status`: open, acknowledged, resolved, dismissed

## Migration Guide

### Initial Setup

1. **Install dependencies**:
   ```bash
   uv sync
   ```

2. **Configure database connection**:
   Create a `.env` file with your PostgreSQL credentials:
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=relationshipos
   DB_USER=postgres
   DB_PASSWORD=your_password
   ```

3. **Create database** (if not exists):
   ```sql
   CREATE DATABASE relationshipos;
   ```

4. **Generate initial migration**:
   ```bash
   uv run alembic revision --autogenerate -m "Initial migration: create all core tables"
   ```

5. **Review migration file**:
   Check the generated migration in `alembic/versions/` to ensure it's correct.

6. **Apply migration**:
   ```bash
   uv run alembic upgrade head
   ```

### Creating New Migrations

1. **Make changes to models** in `src/models/db/`

2. **Generate migration**:
   ```bash
   uv run alembic revision --autogenerate -m "Description of changes"
   ```

3. **Review and edit** the generated migration file if needed

4. **Apply migration**:
   ```bash
   uv run alembic upgrade head
   ```

### Rolling Back Migrations

```bash
# Roll back one migration
uv run alembic downgrade -1

# Roll back to specific revision
uv run alembic downgrade <revision_id>

# Roll back all migrations
uv run alembic downgrade base
```

### Migration Best Practices

1. **Always review autogenerated migrations** before applying
2. **Test migrations** on a development database first
3. **Backup production database** before applying migrations
4. **Use transactions** for data migrations when possible
5. **Document breaking changes** in migration messages

## Performance Considerations

1. **Indexes**: All foreign keys and frequently queried columns are indexed
2. **JSONB**: Metadata columns use JSONB for efficient querying and indexing
3. **Cascade Deletes**: Foreign keys use CASCADE DELETE for data consistency
4. **Composite Indexes**: Frequently queried column combinations have composite indexes
5. **UUID Primary Keys**: UUIDs are used for distributed system compatibility

## Data Integrity

- **Foreign Key Constraints**: All relationships are enforced at the database level
- **Cascade Deletes**: Deleting a parent entity automatically deletes related child entities
- **Unique Constraints**: Email addresses in `persons` table are unique
- **NOT NULL Constraints**: Critical fields are marked as NOT NULL
- **Default Values**: JSONB metadata columns default to empty objects

