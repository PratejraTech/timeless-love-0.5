#!/usr/bin/env -S deno run --allow-read --allow-env

/**
 * Test Runner for Timeless Love Platform
 * 
 * Runs all test suites and provides a comprehensive report
 */

console.log('🧪 Timeless Love - Test Suite Runner\n');
console.log('=' .repeat(60));
console.log('Running comprehensive tests for:');
console.log('  - GCS Service (stubbed GCP connection)');
console.log('  - KV Store (database operations)');
console.log('  - Integration tests (end-to-end workflows)');
console.log('=' .repeat(60));
console.log('');

interface TestResult {
  suite: string;
  passed: number;
  failed: number;
  duration: number;
}

const testResults: TestResult[] = [];

async function runTestSuite(suiteName: string, testFile: string) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`📋 Running ${suiteName}`);
  console.log('='.repeat(60));
  
  const startTime = Date.now();
  
  try {
    const command = new Deno.Command('deno', {
      args: ['test', '--allow-read', '--allow-env', '--allow-net', testFile],
      stdout: 'piped',
      stderr: 'piped',
    });
    
    const { code, stdout, stderr } = await command.output();
    const output = new TextDecoder().decode(stdout);
    const errorOutput = new TextDecoder().decode(stderr);
    
    console.log(output);
    if (errorOutput) {
      console.error(errorOutput);
    }
    
    const duration = Date.now() - startTime;
    
    // Parse test results from output
    const passedMatch = output.match(/(\d+) passed/);
    const failedMatch = output.match(/(\d+) failed/);
    
    const passed = passedMatch ? parseInt(passedMatch[1]) : 0;
    const failed = failedMatch ? parseInt(failedMatch[1]) : 0;
    
    testResults.push({
      suite: suiteName,
      passed,
      failed,
      duration,
    });
    
    return code === 0;
  } catch (error) {
    console.error(`❌ Error running ${suiteName}:`, error);
    testResults.push({
      suite: suiteName,
      passed: 0,
      failed: 1,
      duration: Date.now() - startTime,
    });
    return false;
  }
}

// Run all test suites
const allPassed = await (async () => {
  const gcsResult = await runTestSuite(
    'GCS Service Tests',
    './gcs_service.test.tsx'
  );
  
  const kvResult = await runTestSuite(
    'KV Store Tests',
    './kv_store.test.tsx'
  );
  
  const integrationResult = await runTestSuite(
    'Integration Tests',
    './integration.test.tsx'
  );
  
  return gcsResult && kvResult && integrationResult;
})();

// Print summary
console.log('\n\n');
console.log('=' .repeat(60));
console.log('📊 TEST SUMMARY');
console.log('=' .repeat(60));

let totalPassed = 0;
let totalFailed = 0;
let totalDuration = 0;

testResults.forEach(result => {
  totalPassed += result.passed;
  totalFailed += result.failed;
  totalDuration += result.duration;
  
  const status = result.failed === 0 ? '✅' : '❌';
  console.log(`\n${status} ${result.suite}`);
  console.log(`   Passed: ${result.passed}`);
  console.log(`   Failed: ${result.failed}`);
  console.log(`   Duration: ${result.duration}ms`);
});

console.log('\n' + '='.repeat(60));
console.log('TOTAL RESULTS:');
console.log(`   Total Passed: ${totalPassed}`);
console.log(`   Total Failed: ${totalFailed}`);
console.log(`   Total Duration: ${totalDuration}ms`);
console.log(`   Success Rate: ${totalPassed + totalFailed > 0 ? ((totalPassed / (totalPassed + totalFailed)) * 100).toFixed(2) : 0}%`);
console.log('='.repeat(60));

if (allPassed) {
  console.log('\n✅ All tests passed! Platform is functional.\n');
  Deno.exit(0);
} else {
  console.log('\n❌ Some tests failed. Please review the output above.\n');
  Deno.exit(1);
}
