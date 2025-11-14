# Tracing and Replay

This document describes the tracing and replay system for translations.

## Overview

All LLM events and graph executions are traced for reproducibility, debugging, and analysis. Traces can be replayed to reproduce past translations.

## Tracing Components

### 1. LLM Tracing

The `LLMTracer` traces:
- All LLM API calls
- Prompts and system prompts
- Responses
- Model used
- Metadata

Integration with LangSmith provides additional observability.

### 2. Execution Tracing

The `ExecutionTracer` traces:
- Each graph execution step
- State snapshots
- Input/output data
- Errors
- Step history

### 3. Trace Storage

The `TraceStorage` stores:
- Complete execution traces
- LLM call traces
- Step-by-step execution logs
- Metadata

## Trace Structure

Each trace includes:
- Execution ID (unique identifier)
- Initial state
- Final state
- Step-by-step execution log
- LLM call logs
- Error information (if any)

## Replay Service

The `ReplayService` allows:
- Retrieving traces by execution ID
- Replaying past translations
- Analyzing execution patterns
- Debugging issues

## Reproducibility

Traces enable:
- Reproducing exact translations
- Debugging translation issues
- Analyzing translation quality
- Auditing translations
- Training and improvement

## Usage

```python
from src.engine.tracing import TraceService, ReplayService

# Get trace
trace_service = TraceService(db)
trace = trace_service.get_trace(execution_id)

# Replay
replay_service = ReplayService(db)
result = replay_service.replay_translation(execution_id)
```

## Integration

Tracing is integrated into:
- LangGraph execution (automatic)
- LLM client (automatic)
- Translation engine (automatic)

No manual tracing code is required in application code.

