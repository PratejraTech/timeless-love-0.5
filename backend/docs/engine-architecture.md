# Engine Architecture

This document describes the architecture of the bidirectional relational translation engine.

## Overview

The engine is a domain-agnostic, extensible system for translating communication between roles while preserving meaning, intent, emotional content, and context. All translation flows run through a deterministic LangGraph execution spine.

## Architecture Principles

1. **Domain Neutral**: Core engine contains no domain-specific logic
2. **Role Neutral**: Works with any role definitions
3. **Directional but Symmetric**: Every translation is explicitly RoleA → RoleB
4. **Extensible**: New domains added via plugins without modifying core
5. **LLM-backed but Strongly Typed**: All LLM output conforms to Pydantic schemas
6. **Auditable, Replayable, Explainable**: All executions are traced and can be replayed
7. **Safe**: Multiple safety filters ensure content safety and quality

## Component Architecture

### 1. Ingestion Pipeline (`src/engine/ingestion/`)

Accepts raw input (text, media) and stores as immutable `MessageOriginal`.

**Components**:
- `IngestionService`: Main orchestrator
- `TextProcessor`: Processes text input
- `MediaProcessor`: Handles S3 media uploads
- `InputValidator`: Validates input before storage

### 2. Classification System (`src/engine/classification/`)

Detects domain, roles, direction, and selects translation schema.

**Components**:
- `Classifier`: Main orchestrator
- `DomainDetector`: Detects domain from content/context
- `RoleIdentifier`: Identifies Role A and Role B
- `DirectionDeterminer`: Determines A_TO_B or B_TO_A
- `SchemaSelector`: Selects appropriate translation schema

### 3. Context Retrieval (`src/engine/context/`)

Pulls historical context for translation.

**Components**:
- `ContextService`: Main orchestrator
- `RoleContextRetriever`: Gets role preferences and metadata
- `HistoricalRetriever`: Retrieves past communications
- `EmotionalPatternAnalyzer`: Analyzes emotional patterns
- `RelationshipStateTracker`: Tracks relationship state

### 4. Translation Pipeline (`src/engine/translation/`)

Core bidirectional translation with LLM.

**Components**:
- `TranslationEngine`: Implements `TranslationEngine` abstract class
- `IntentExtractor`: Extracts explicit and implicit intents
- `EmotionExtractor`: Extracts emotional signals
- `KeyPointIdentifier`: Identifies must-preserve points
- `LLMClient`: OpenAI integration with structured output
- `SchemaValidator`: Validates translations against Pydantic schemas

### 5. LangGraph Execution Spine (`src/engine/graph/`)

Deterministic graph execution for all translation flows.

**Components**:
- `TranslationGraph`: Main LangGraph definition
- `TranslationState`: Graph state schema (Pydantic)
- Nodes: `ingestion_node`, `classification_node`, `context_retrieval_node`, `translation_node`, `validation_node`, `storage_node`

### 6. Logging & Tracing (`src/engine/tracing/`)

Structured traces for all LLM events, reproducibility.

**Components**:
- `TraceService`: Main orchestrator
- `LLMTracer`: Traces LLM calls (LangSmith integration)
- `ExecutionTracer`: Traces graph execution
- `TraceStorage`: Stores traces for replay
- `ReplayService`: Replays past translations

### 7. Memory & Summarization (`src/engine/memory/`)

Semantic indexing, summarization, relationship evolution.

**Components**:
- `EmbeddingService`: Generates and stores embeddings
- `SemanticIndexer`: Indexes messages for retrieval
- `SummarizationService`: Long-term summarization
- `RelationshipEvolutionTracker`: Tracks relationship changes over time

### 8. Insights & Metrics (`src/engine/insights/`)

Generate relationship health metrics, detect patterns.

**Components**:
- `MetricsGenerator`: Generates RelationshipMetrics
- `TrendDetector`: Detects communication trends
- `IntensityAnalyzer`: Detects intensity spikes
- `SentimentAnalyzer`: Analyzes sentiment shifts
- `HealthScorer`: Calculates relationship health scores
- `AlertGenerator`: Generates RelationshipAlerts

### 9. Safety System (`src/engine/safety/`)

Content safety, hallucination detection, meaning preservation.

**Components**:
- `SafetyFilter`: Main orchestrator
- `HarmfulContentDetector`: Detects harmful content
- `HallucinationDetector`: Detects LLM hallucinations
- `MeaningPreservationValidator`: Validates meaning preservation
- `ToneValidator`: Validates tone preservation
- `AccessController`: Enforces privacy/access rules

## Execution Flow

1. **Ingestion**: Raw input → `MessageOriginal` (immutable)
2. **Classification**: Detect domain, roles, direction, schema
3. **Context Retrieval**: Pull historical context
4. **Translation**: Generate role-appropriate translation
5. **Validation**: Validate quality and safety
6. **Storage**: Store translation (append-only)

All steps are orchestrated by the LangGraph execution spine for deterministic, reproducible execution.

## Integration Points

- **Repositories**: All components use the repository layer for data access
- **Domain Plugins**: Classification and translation use domain plugins for context
- **Database**: PostgreSQL for persistence, with Alembic for migrations
- **LLM**: OpenAI for translation and analysis (structured output)
- **Storage**: S3 for media assets
- **Tracing**: LangSmith for LLM call tracing

## Extensibility

New domains are added by:
1. Creating a domain plugin implementing `DomainPlugin`
2. Registering the plugin in the domain plugins dictionary
3. The core engine automatically uses the plugin for classification and translation

No core engine code needs to be modified.

