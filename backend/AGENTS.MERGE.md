# AGENTS.MERGE.md - Backend Merge Monitoring and Preparation Instructions

## Purpose

This document provides strict backend instructions for automated agents monitoring merge operations in the RelationshipOS repository. All agents MUST follow these procedures exactly during merge preparation, execution, and verification.

---

## 1. Pre-Merge Preparation Phase

### 1.1 Code Quality Verification

**MANDATORY CHECKS - Execute in order:**

1. **Import Path Verification**
   ```bash
   # Check for incorrect import paths (missing 'engine' in paths)
   grep -r "from \.\.\.\.[^e]" src/engine/graph/nodes/ | grep -v "engine"
   grep -r "from \.\.\.\.[^e]" src/engine/safety/ | grep -v "engine"
   # Expected: No matches (all should include 'engine' or be correct)
   ```

2. **Module Export Verification**
   ```bash
   # Verify critical modules are exported from __init__.py
   python3 -c "from src.engine.translation import TranslationInputModel, TranslationOutputModel; print('OK')"
   python3 -c "from src.engine.safety import SafetyFilter; print('OK')"
   python3 -c "from src.engine.context import ContextService; print('OK')"
   python3 -c "from src.engine.insights import AlertGenerator, MetricsGenerator; print('OK')"
   python3 -c "from src.engine.memory import MemoryOrchestrator; print('OK')"
   # Expected: All should print 'OK' without errors
   ```

3. **Test Discovery Verification**
   ```bash
   uv run pytest --collect-only tests/integration/test_translation_engine_e2e.py 2>&1 | grep -E "(ERROR|ImportError|ModuleNotFoundError)"
   uv run pytest --collect-only tests/integration/test_timeless_love_e2e.py 2>&1 | grep -E "(ERROR|ImportError|ModuleNotFoundError)"
   # Expected: No matches (no import errors)
   ```

### 1.2 Test Suite Validation

**MANDATORY - Run full test suite before merge:**

```bash
# Run all E2E tests with coverage
uv run pytest tests/integration/test_translation_engine_e2e.py tests/integration/test_timeless_love_e2e.py -v --cov=src --cov-report=term --cov-report=html

# Success criteria:
# - All tests must pass (exit code 0)
# - No import errors
# - No ModuleNotFoundError exceptions
# - Test count: 12 tests minimum (6 translation engine + 6 timeless love)
```

**Expected Output:**
```
======================== 12 passed in X.XXs ========================
```

**FAILURE CONDITIONS:**
- Any test failure
- Any import error during collection
- Exit code != 0
- **ACTION**: Block merge, report failures

### 1.3 Database Schema Compatibility

**Verify SQLite compatibility for tests:**

```bash
# Check that all JSONB and ARRAY types are handled in conftest.py
grep -A 5 "visit_jsonb\|visit_array" tests/conftest.py
# Expected: Should show monkey-patching for SQLite compatibility
```

### 1.4 Dependency Verification

**Check required packages:**

```bash
# Verify all test dependencies are installed
uv pip list | grep -E "(pytest|hypothesis|sqlalchemy|pydantic)"
# Expected: pytest, pytest-asyncio, pytest-cov, hypothesis, sqlalchemy, pydantic present
```

---

## 2. Merge Execution Phase

### 2.1 Real-Time Monitoring

**During merge execution, monitor for:**

1. **File Changes Detection**
   ```bash
   # Monitor changed files in engine/graph/nodes/ directory
   git diff --name-only | grep "src/engine/graph/nodes/"
   git diff --name-only | grep "src/engine/safety/"
   git diff --name-only | grep "src/engine/translation/__init__.py"
   ```

2. **Import Statement Changes**
   ```bash
   # Verify no regressions in import paths
   git diff | grep -E "^\+.*from \.\.\.\.[^e]" | grep -v "engine"
   # Expected: No matches (all imports should include 'engine')
   ```

3. **Test File Integrity**
   ```bash
   # Verify test files are not corrupted
   git diff tests/integration/ | grep -E "^\+.*execution_id.*uuid4\(\)" | grep -v "str("
   # Expected: No matches (execution_id must use str(uuid4()))
   ```

### 2.2 Validation Checkpoints

**Execute after each merge commit:**

```bash
# Quick validation
python3 -m py_compile src/engine/graph/nodes/*.py
python3 -m py_compile src/engine/safety/*.py
# Expected: No syntax errors (exit code 0)
```

---

## 3. Post-Merge Verification Phase

### 3.1 Immediate Post-Merge Checks (MANDATORY)

**Execute within 1 minute of merge completion:**

1. **Import Validation**
   ```bash
   # Test all critical imports
   python3 << 'EOF'
   import sys
   errors = []
   
   try:
       from src.engine.translation import TranslationEngine, LLMClient, TranslationInputModel, TranslationOutputModel
   except Exception as e:
       errors.append(f"Translation imports: {e}")
   
   try:
       from src.engine.safety import SafetyFilter
   except Exception as e:
       errors.append(f"Safety imports: {e}")
   
   try:
       from src.engine.context import ContextService
   except Exception as e:
       errors.append(f"Context imports: {e}")
   
   try:
       from src.engine.insights import AlertGenerator, MetricsGenerator
   except Exception as e:
       errors.append(f"Insights imports: {e}")
   
   try:
       from src.engine.memory import MemoryOrchestrator
   except Exception as e:
       errors.append(f"Memory imports: {e}")
   
   try:
       from src.engine.graph.nodes.call_translator_llm_node import create_call_translator_llm_node
   except Exception as e:
       errors.append(f"Graph nodes imports: {e}")
   
   if errors:
       print("IMPORT ERRORS DETECTED:", file=sys.stderr)
       for e in errors:
           print(f"  - {e}", file=sys.stderr)
       sys.exit(1)
   else:
       print("All imports validated successfully")
   EOF
   
   # Expected: "All imports validated successfully" (exit code 0)
   # On failure: Exit code 1, report all errors
   ```

2. **Test Collection Verification**
   ```bash
   # Verify tests can be discovered
   uv run pytest --collect-only tests/integration/test_translation_engine_e2e.py tests/integration/test_timeless_love_e2e.py 2>&1 | tee /tmp/test_collection.log
   
   # Parse results
   COLLECTED=$(grep -E "collected [0-9]+ items" /tmp/test_collection.log | tail -1)
   ERRORS=$(grep -c "ERROR\|ImportError\|ModuleNotFoundError" /tmp/test_collection.log || echo "0")
   
   echo "Tests collected: $COLLECTED"
   echo "Errors found: $ERRORS"
   
   if [ "$ERRORS" != "0" ]; then
       echo "FAILURE: Test collection errors detected" >&2
       exit 1
   fi
   
   # Expected: "collected 12 items" (or more), Errors: 0
   ```

3. **Critical Path Execution Test**
   ```bash
   # Run minimal smoke test
   uv run pytest tests/integration/test_translation_engine_e2e.py::TestTranslationEngineE2E::test_translation_engine_e2e_basic_flow -v --tb=short 2>&1 | tee /tmp/smoke_test.log
   
   # Check result
   if grep -q "PASSED\|passed" /tmp/smoke_test.log && ! grep -q "FAILED\|failed\|ERROR" /tmp/smoke_test.log; then
       echo "Smoke test: PASSED"
   else
       echo "Smoke test: FAILED" >&2
       cat /tmp/smoke_test.log >&2
       exit 1
   fi
   ```

### 3.2 Full Test Suite Execution (MANDATORY)

**Execute within 5 minutes of merge completion:**

```bash
# Run complete E2E test suite
uv run pytest tests/integration/test_translation_engine_e2e.py tests/integration/test_timeless_love_e2e.py \
    -v \
    --tb=short \
    --cov=src \
    --cov-report=term \
    --cov-report=html \
    --junit-xml=/tmp/junit_results.xml \
    2>&1 | tee /tmp/full_test_results.log

# Parse and validate results
PASSED=$(grep -oE "[0-9]+ passed" /tmp/full_test_results.log | tail -1 || echo "0 passed")
FAILED=$(grep -oE "[0-9]+ failed" /tmp/full_test_results.log | tail -1 || echo "0 failed")
ERRORS=$(grep -cE "ERROR|ImportError|ModuleNotFoundError" /tmp/full_test_results.log || echo "0")

echo "Test Results Summary:"
echo "  Passed: $PASSED"
echo "  Failed: $FAILED"
echo "  Errors: $ERRORS"

# Success criteria
if echo "$PASSED" | grep -q "[1-9][0-9]* passed" && [ "$FAILED" = "0 failed" ] && [ "$ERRORS" = "0" ]; then
    echo "STATUS: ALL TESTS PASSED"
    exit 0
else
    echo "STATUS: TESTS FAILED" >&2
    cat /tmp/full_test_results.log >&2
    exit 1
fi

# Expected:
# - Passed: "12 passed" (minimum)
# - Failed: "0 failed"
# - Errors: 0
# - Exit code: 0
```

### 3.3 Module Import Graph Validation

**Verify complete import chain:**

```bash
# Test import chain from test files
python3 << 'EOF'
import sys
from pathlib import Path

test_file = Path("tests/integration/test_timeless_love_e2e.py")
code = test_file.read_text()

# Check that imports can resolve
try:
    # Simulate imports
    exec("""
from src.engine.translation import TranslationEngine, LLMClient
from src.engine.translation.schemas import TranslationInputModel, TranslationOutputModel
from src.engine.graph.nodes.call_translator_llm_node import create_call_translator_llm_node
from src.engine.graph.state import TranslationState
from src.domains.timeless_love.plugin import TimelessLoveDomainPlugin
from src.models.schemas import RoleProfile, MessageOriginal
""")
    print("Import chain validation: PASSED")
except Exception as e:
    print(f"Import chain validation: FAILED - {e}", file=sys.stderr)
    sys.exit(1)
EOF

# Expected: "Import chain validation: PASSED" (exit code 0)
```

---

## 4. Continuous Monitoring (Post-Merge)

### 4.1 Periodic Health Checks

**Execute every 10 minutes for first hour after merge:**

```bash
# Health check script
HEALTH_CHECK_INTERVAL=600  # 10 minutes

while true; do
    # Quick test execution
    uv run pytest tests/integration/test_translation_engine_e2e.py::TestTranslationEngineE2E::test_translation_engine_e2e_basic_flow \
        -v --tb=line 2>&1 | grep -E "(PASSED|FAILED|ERROR)" | tail -1
    
    # Check exit code
    if [ $? -eq 0 ]; then
        echo "$(date): Health check: PASSED"
    else
        echo "$(date): Health check: FAILED - ALERT" >&2
        # Trigger alert (implementation specific)
    fi
    
    sleep $HEALTH_CHECK_INTERVAL
done
```

### 4.2 Regression Detection

**Monitor for import path regressions:**

```bash
# Watch for incorrect import patterns
git log --since="1 hour ago" --name-only --pretty=format:"" | \
    grep -E "src/engine/(graph/nodes|safety|translation)" | \
    sort -u | \
    xargs -I {} grep -H "from \.\.\.\.[^e]" {} 2>/dev/null | \
    grep -v "engine"
# Expected: No matches (all imports must include 'engine' where appropriate)
```

---

## 5. Rollback Procedures

### 5.1 Automated Rollback Triggers

**Rollback conditions (execute immediately if detected):**

1. **Import Errors Detected**
   ```bash
   if grep -r "ModuleNotFoundError\|ImportError" /tmp/test_results.log; then
       echo "ROLLBACK TRIGGERED: Import errors detected"
       git revert HEAD --no-edit
       git push origin main
       exit 1
   fi
   ```

2. **Test Suite Failures**
   ```bash
   FAILED_COUNT=$(grep -oE "[0-9]+ failed" /tmp/full_test_results.log | grep -oE "[0-9]+" || echo "0")
   if [ "$FAILED_COUNT" -gt 0 ]; then
       echo "ROLLBACK TRIGGERED: $FAILED_COUNT test(s) failed"
       git revert HEAD --no-edit
       git push origin main
       exit 1
   fi
   ```

3. **Critical Import Chain Broken**
   ```bash
   python3 << 'EOF'
   try:
       from src.engine.graph.nodes.call_translator_llm_node import create_call_translator_llm_node
   except Exception:
       import sys
       print("ROLLBACK TRIGGERED: Critical import chain broken", file=sys.stderr)
       sys.exit(1)
   EOF
   # Exit code 1 = trigger rollback
   ```

### 5.2 Rollback Verification

**After rollback, verify:**

```bash
# Re-run all post-merge checks
# Expected: All tests pass, all imports work
```

---

## 6. Reporting Requirements

### 6.1 Merge Status Report

**Generate after merge completion:**

```bash
cat > /tmp/merge_status_report.txt << 'EOF'
=== MERGE STATUS REPORT ===
Timestamp: $(date)
Branch: $(git rev-parse --abbrev-ref HEAD)
Commit: $(git rev-parse HEAD)

IMPORT VALIDATION:
$(python3 << 'PYEOF'
try:
    from src.engine.translation import TranslationInputModel, TranslationOutputModel
    print("  TranslationInputModel, TranslationOutputModel: OK")
except Exception as e:
    print(f"  TranslationInputModel, TranslationOutputModel: FAILED - {e}")

try:
    from src.engine.safety import SafetyFilter
    print("  SafetyFilter: OK")
except Exception as e:
    print(f"  SafetyFilter: FAILED - {e}")

try:
    from src.engine.graph.nodes.call_translator_llm_node import create_call_translator_llm_node
    print("  create_call_translator_llm_node: OK")
except Exception as e:
    print(f"  create_call_translator_llm_node: FAILED - {e}")
PYEOF
)

TEST RESULTS:
$(uv run pytest tests/integration/test_translation_engine_e2e.py tests/integration/test_timeless_love_e2e.py --collect-only -q 2>&1 | tail -1)

STATUS: $(if uv run pytest tests/integration/test_translation_engine_e2e.py tests/integration/test_timeless_love_e2e.py -v --tb=no 2>&1 | grep -q "passed"; then echo "PASSED"; else echo "FAILED"; fi)
EOF

cat /tmp/merge_status_report.txt
```

### 6.2 Alert Conditions

**Send alerts for:**

1. Any import error during test collection
2. Any test failure in E2E test suite
3. Rollback execution
4. Health check failures (3 consecutive)

---

## 7. File Integrity Checksums

**Track critical files for changes:**

```bash
# Generate checksums of critical files
sha256sum src/engine/translation/__init__.py > /tmp/critical_files.sha256
sha256sum src/engine/graph/nodes/context_retrieval_node.py >> /tmp/critical_files.sha256
sha256sum src/engine/graph/nodes/generate_insights_or_alerts_node.py >> /tmp/critical_files.sha256
sha256sum src/engine/graph/nodes/update_memory_indexes_node.py >> /tmp/critical_files.sha256
sha256sum src/engine/graph/nodes/postprocess_and_guardrails_node.py >> /tmp/critical_files.sha256
sha256sum src/engine/safety/safety_filter.py >> /tmp/critical_files.sha256

# Verify no unexpected changes
git diff --exit-code $(cat /tmp/critical_files.sha256 | awk '{print $2}')
# Exit code 0 = no unexpected changes
```

---

## 8. Execution Order (Strict)

**Agents MUST execute in this order:**

1. **Pre-merge:** Sections 1.1 → 1.2 → 1.3 → 1.4
2. **During merge:** Section 2.1 → 2.2 (continuous)
3. **Post-merge (immediate):** Section 3.1 (all checks in parallel if possible)
4. **Post-merge (within 5 min):** Section 3.2
5. **Post-merge (within 10 min):** Section 3.3
6. **Continuous:** Section 4.1 (if configured)
7. **On failure:** Section 5.1 → 5.2

---

## 9. Success Criteria Summary

**Merge is considered successful ONLY if:**

- ✅ All import path verifications pass (Section 1.1)
- ✅ All test discovery succeeds with 0 errors (Section 1.2)
- ✅ Full test suite passes (12+ tests, 0 failures) (Section 3.2)
- ✅ All critical imports resolve (Section 3.1)
- ✅ Import chain validation passes (Section 3.3)
- ✅ No rollback triggers activated (Section 5.1)

**Any failure = Immediate rollback + Alert**

---

## 10. Agent Configuration

**Required environment variables:**

```bash
export MERGE_MONITORING_ENABLED=true
export TEST_TIMEOUT=300  # 5 minutes for full test suite
export HEALTH_CHECK_INTERVAL=600  # 10 minutes
export ROLLBACK_ON_FAILURE=true
export ALERT_ON_FAILURE=true
```

**Required permissions:**
- Read access to repository
- Execute pytest commands
- Write to /tmp for logs
- Git read access (for verification)

---

## End of Document

**Version:** 1.0  
**Last Updated:** Merge completion  
**Status:** Active  
**Critical:** YES - All agents must follow exactly

