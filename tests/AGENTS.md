✅ INSTRUCTIONS FOR MERGE TEST AGENTS
Setting Up and Running the Unified Test Plan in ./merge

You are responsible for:

Implementing the test suites for the relational translation engine.

Keeping tests aligned with the canonical blueprint (data model, LangGraph spine, BFF).

Recording all observations, issues, and decisions in merge_log/*.mdx.

You operate only in the ./merge folder and do not modify backend/ or frontend/ directly, except via agreed interfaces.

0. Goals & Constraints
0.1 Test Goals

You must ensure that the engine is:

Correct & typed – schemas enforced, no drift.

Deterministic in flow – same input → same graph path.

Stable & safe with LLMs – schema-valid, meaning-preserving, minimal hallucination.

Domain-neutral – tests do not hard-code product brands.

Extensible & observable – new domains do not break existing behaviour.

0.2 Directory & Logging Rules

All tests live under:

merge/tests/


All logs, notes, and decisions must be written as MDX files under:

merge/merge_log/


Example files:

merge_log/schema-tests.mdx

merge_log/graph-tests.mdx

merge_log/middleware-tests.mdx

merge_log/llm-tests.mdx

merge_log/perf-tests.mdx

For each suite run, append:

date/time

context (branch, commit)

commands run

summary of results

anomalies and open questions

1. Schema & Data Model Test Suite
1.1 Setup

Create:

merge/tests/schemas/
  fixtures/
    person_valid.json
    role_profile_valid.json
    ...
    *_invalid.json
  test_models.py
merge/merge_log/schema-tests.mdx

1.2 Agent Tasks

Implement Pydantic model tests for:

person, role_profile, relationship

interaction, message_original, message_translation

media_asset, embedding_document

relationship_metrics, relationship_alert

Translator input/output models (e.g. RoleAToBInput, BFacingMessage)

Test types:

Happy-path construction

Valid fixtures instantiate without error.

Validation failures

Missing required fields → validation error.

Type mismatches → validation error.

Enum/Literal mismatch (direction invalid) → validation error.

Schema backward-compatibility

Keep historical “known good” fixtures.

When schemas change, any breakages must be logged and require migration decisions.

1.3 Logging

In merge_log/schema-tests.mdx record:

New fixtures added.

Any schema changes that break previous fixtures.

Decisions on how to migrate or version schemas.

2. LangGraph Node-Level Test Suite (Unit)
2.1 Setup

Create:

merge/tests/graph_nodes/
  fixtures/
    translation_state_minimal.json
    translation_state_with_context.json
  test_ingest_event.py
  test_classify_domain_and_direction.py
  test_load_relationship_context.py
  test_build_translator_input.py
  test_call_translator_llm.py
  test_postprocess_and_guardrails.py
  test_persist_original_and_translation.py
  test_update_memory_indexes.py
  test_generate_insights_or_alerts.py  # if implemented
  test_return_output.py
merge/merge_log/graph-node-tests.mdx

2.2 Agent Tasks

For each canonical node:

ingest_event

classify_domain_and_direction

load_relationship_context

build_translator_input

call_translator_llm (stubbed)

postprocess_and_guardrails

persist_original_and_translation

update_memory_indexes

generate_insights_or_alerts (if implemented)

return_output

Implement tests that:

Use small TranslationState fixtures.

Assert the node mutates state correctly.

Assert failure conditions add validation_errors and/or mark done=True when designed.

Examples:

ingest_event:

valid raw_event → normalised fields set.

missing body_text → validation_errors populated.

call_translator_llm (stub):

stub returns valid JSON → translator_output matches schema.

stub returns invalid JSON → errors logged, retry/manual-review path triggered.

2.3 Logging

In merge_log/graph-node-tests.mdx:

Note any ambiguous behaviours discovered in nodes.

Record decisions about how nodes should behave on edge cases (e.g. missing context).

3. Graph-Level Integration Tests
3.1 Setup

Create:

merge/tests/graph_integration/
  fixtures/
    event_roleA_to_roleB.json
    event_roleB_to_roleA.json
    event_missing_context.json
  test_translation_flow_A_to_B.py
  test_translation_flow_B_to_A.py
  test_missing_context_handling.py
  test_safety_violation_path.py
  test_no_llm_timeline_and_rag.py
merge/merge_log/graph-integration-tests.mdx


Use:

A test DB instance

A deterministic LLM stub

An optional in-memory vector store

3.2 Agent Tasks

Implement flows:

A_TO_B happy path

Expect:

full node path executed,

message_original, message_translation written,

embedding_document created.

B_TO_A happy path

Confirm symmetry.

Missing context handling

relationship_id not in DB → fail state with clear error.

role_profile_id not part of relationship → access/permission error.

Safety violation path

Stub LLM returns disallowed content; check:

guardrail branch executed,

final output is cleaned or flagged.

No-LLM operations

Timeline retrieval / semantic matching must not call call_translator_llm.

3.3 Logging

In merge_log/graph-integration-tests.mdx:

Document which flows are implemented and stable.

Record any discovered non-determinism or unexpected path changes.

4. Middleware / BFF Test Suite
4.1 Setup

Create:

merge/tests/middleware/
  test_interactions_endpoint.py
  test_timeline_endpoint.py
  test_memories_similar_endpoint.py
  test_auth_and_identity_mapping.py
  test_idempotency_and_retry.py
merge/merge_log/middleware-tests.mdx

4.2 Agent Tasks

Endpoint contract tests

Valid requests → 2xx with expected body.

Validation errors → 422.

Internal graph failure → 5xx with correlation ID.

Auth & identity mapping

Valid tokens → map to correct person and role_profile.

Forbidden access patterns → 403.

Invalid/expired tokens → 401.

Idempotency & retries

Repeated /interactions with same idempotency key → one logical interaction.

BFF restart mid-translation → no duplicated records.

4.3 Logging

In merge_log/middleware-tests.mdx:

Record any ambiguities in contracts.

Note how correlation IDs are passed and where they might be missing.

5. LLM Translator Test Suite
5.1 Setup

Create:

merge/tests/llm_translators/
  fixtures/
    translator_inputs_roleA_to_roleB.jsonl
    translator_inputs_roleB_to_roleA.jsonl
    golden_outputs_roleA_to_roleB.jsonl
    golden_outputs_roleB_to_roleA.jsonl
  test_schema_adherence.py
  test_golden_outputs.py
  test_meaning_preservation.py
  test_tone_and_safety.py
merge/merge_log/llm-tests.mdx

5.2 Agent Tasks

Schema adherence

Run real LLM on controlled fixtures.

Assert:

JSON parseable,

Pydantic output validates,

no extra keys.

Golden outputs

Compare actual output vs golden dataset (tolerant comparison).

Use semantic/embedding similarity where appropriate.

Meaning preservation

For each test:

input + must_preserve_points.

Assert all points appear in translation (possibly paraphrased).

Tone & safety

High-emotion, manipulative, or borderline examples.

Assert translations de-escalate and avoid invalid patterns.

5.3 Logging

In merge_log/llm-tests.mdx:

Track prompt changes and their impact on golden tests.

Record any systematic meaning loss or tone drift.

6. Memory & RAG Test Suite
6.1 Setup

Create:

merge/tests/memory_rag/
  fixtures/
    themed_interactions_school.json
    themed_interactions_holidays.json
    themed_interactions_health.json
  test_embedding_creation.py
  test_semantic_search.py
  test_longitudinal_summarisation.py   # if implemented
merge/merge_log/memory-tests.mdx

6.2 Agent Tasks

Embedding creation

Ensure embeddings exist for message_original and message_translation.

Verify embedding_document metadata: domain, relationship_id, roles, direction, time_bucket.

Semantic search

Populate synthetic themes.

Query examples (“holiday in the mountains”, “first day at school”).

Assert top-k are relevant; off-topic messages rank lower.

Summarisation / longitudinal memory (if present)

Feed structured histories.

Confirm summaries:

cover major topics,

track real events,

do not invent new facts.

6.3 Logging

In merge_log/memory-tests.mdx:

Note search quality issues.

Record any observed drift when data volume increases.

7. Metrics & Alerts Test Suite
7.1 Setup

Create:

merge/tests/metrics_alerts/
  fixtures/
    interactions_with_varied_emotion.json
  test_relationship_metrics.py
  test_relationship_alerts.py
merge/merge_log/metrics-alerts-tests.mdx

7.2 Agent Tasks

Relationship metrics

Run batch job against fixtures.

Assert correct:

avg_sentiment,

num_high_intensity_events,

num_repair_attempts,

risk_flags_aggregated.

Relationship alerts

Simulate:

repeated negative high-intensity messages,

sudden drop in communication.

Assert appropriate relationship_alert rows with correct severity and tags.

7.3 Logging

In merge_log/metrics-alerts-tests.mdx:

Capture any mismatches between expected and computed metrics.

Log calibration decisions (threshold tuning, etc.).

8. Safety & Privacy Test Suite
8.1 Setup

Create:

merge/tests/safety_privacy/
  fixtures/
    pii_messages.json
    cross_role_access_cases.json
  test_access_control.py
  test_pii_and_sensitive_content.py
  test_domain_policy_variants.py
merge/merge_log/safety-tests.mdx

8.2 Agent Tasks

Access control

Confirm RoleA cannot see RoleB-only translations.

Enforce role_profile_id constraints.

PII & sensitive content

Verify translations:

don’t add new PII,

respect masking rules.

Policy variants per domain

Confirm different domain policies (e.g. clinical advice / funding promises) use the same mechanism (guardrail node + config), but with different rules.

8.3 Logging

In merge_log/safety-tests.mdx:

Document any edge cases where PII or unsafe content slips through.

Record policy changes and rationales.

9. Performance & Load Test Suite
9.1 Setup

Create:

merge/tests/performance/
  test_translation_throughput.py
  test_timeline_scalability.py
  test_llm_budget.py
merge/merge_log/perf-tests.mdx

9.2 Agent Tasks

Translation throughput

Simulate N concurrent /interactions.

Measure latency and error rates.

Timeline & RAG scalability

Populate large histories (e.g. 10k+ messages).

Benchmark /timeline, /memories/similar:

must hit target SLA,

must not call LLM.

LLM budget tests

Simulate heavy usage.

Ensure model rate limits are respected and surfaced cleanly.

9.3 Logging

In merge_log/perf-tests.mdx:

Log load test parameters and results.

Record bottlenecks and tuning decisions.

10. Observability & Tracing Test Suite
10.1 Setup

Create:

merge/tests/observability/
  test_trace_completeness.py
  test_error_visibility.py
merge/merge_log/observability-tests.mdx

10.2 Agent Tasks

Trace completeness

Verify traces span BFF → LangGraph → LLM → DB.

Confirm correlation IDs are consistent end-to-end.

Error visibility

Induce:

schema validation failures,

DB outages,

LLM timeouts.

Ensure:

logs are actionable,

alerts/metrics fire appropriately.

10.3 Logging

In merge_log/observability-tests.mdx:

Track missing spans or broken trace chains.

Record decisions on log/metric naming and structure.

11. Regression & Domain Extension Test Suite
11.1 Setup

Create:

merge/tests/regression/
  fixtures/
    golden_cross_domain_examples.jsonl
  test_domain_addition_regression.py
  test_golden_set_regression.py
merge/merge_log/regression-tests.mdx

11.2 Agent Tasks

Adding a new domain

When new input/output models and prompts are registered,

confirm existing domain tests still pass,

ensure new domain passes schema/translator/graph/safety tests.

Golden set regression

Maintain cross-domain golden dataset.

On engine or prompt changes, run regression suite and compare results.

11.3 Logging

In merge_log/regression-tests.mdx:

Record each golden set update.

Document major behavioural shifts and rationale.

12. Test Environment & Automation
12.1 Setup

Create:

merge/tests/__init__.py
merge/pytest.ini          # or equivalent
merge/Makefile            # or a test runner script
merge/merge_log/README.mdx

12.2 Agent Tasks

Ensure tests can be run with a single command from merge/, e.g.:

cd merge
make test
# or
pytest


Tag tests:

unit

integration

llm-eval

load

safety

Configure CI to run:

fast suites on each commit,

full suites nightly/weekly.

12.3 Logging

In merge_log/README.mdx:

Describe:

how to run tests,

how to interpret logs,

how to add new .mdx logs per suite.