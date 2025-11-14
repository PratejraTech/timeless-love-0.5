#!/bin/bash

echo "🧪 Running Timeless Love Integration Test Suite"
echo "================================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}📋 Test Categories:${NC}"
echo "  1. Middleware Integration Tests"
echo "  2. Authentication Integration Tests"
echo "  3. Component Integration Tests"
echo "  4. End-to-End Workflow Tests"
echo "  5. Existing Route Tests"
echo ""

# Function to run a test file
run_test() {
    local test_name=$1
    local test_file=$2
    
    echo -e "${BLUE}▶ Running: ${test_name}${NC}"
    npm test -- "$test_file" --run
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓ ${test_name} PASSED${NC}"
        return 0
    else
        echo -e "${RED}✗ ${test_name} FAILED${NC}"
        return 1
    fi
}

# Counter for results
PASSED=0
FAILED=0
TOTAL=0

echo -e "${YELLOW}Starting test execution...${NC}"
echo ""

# Run each test suite
test_suites=(
    "Middleware Tests:__tests__/integration/middleware.test.tsx"
    "Authentication Tests:__tests__/integration/authentication.test.tsx"
    "Component Tests:__tests__/integration/components.test.tsx"
    "Workflow Tests:__tests__/integration/workflows.test.tsx"
    "Route Tests:__tests__/routes.test.tsx"
)

for suite in "${test_suites[@]}"; do
    IFS=':' read -r name file <<< "$suite"
    TOTAL=$((TOTAL + 1))
    
    if run_test "$name" "$file"; then
        PASSED=$((PASSED + 1))
    else
        FAILED=$((FAILED + 1))
    fi
    
    echo ""
done

# Summary
echo "================================================"
echo -e "${BLUE}📊 Test Summary${NC}"
echo "================================================"
echo -e "Total Test Suites: $TOTAL"
echo -e "${GREEN}Passed: $PASSED${NC}"
echo -e "${RED}Failed: $FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}❌ Some tests failed${NC}"
    exit 1
fi
