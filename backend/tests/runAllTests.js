const { spawnSync } = require('child_process');
const path = require('path');

console.log('===============================================================');
console.log(' YELLOW METAL GOLD LOAN PORTAL — MASTER BACKEND TEST RUNNER   ');
console.log('===============================================================');

const testSuites = [
  { name: '1. Financial Math & LTV Cap Unit Tests', file: 'calculations.test.js' },
  { name: '2. Validation Matrix & Input Injection Tests', file: 'validationMiddleware.test.js' },
  { name: '3. Deduplication Time-Shift & 7-Day Window Tests', file: 'deduplication.test.js' },
  { name: '4. Full End-to-End HTTP API Integration Tests', file: 'integration.test.js' },
];

let allPassed = true;

for (const suite of testSuites) {
  const filePath = path.join(__dirname, suite.file);
  const result = spawnSync('node', [filePath], {
    stdio: 'inherit',
    cwd: path.join(__dirname, '..'),
  });

  if (result.status !== 0) {
    console.error(`\n❌ Test Suite Failed: ${suite.name} (Exit Code: ${result.status})`);
    allPassed = false;
    break;
  }
}

console.log('\n===============================================================');
if (allPassed) {
  console.log(' 🎉 ALL BACKEND TEST SUITES PASSED (100% SUCCESS)              ');
  console.log('===============================================================');
  process.exit(0);
} else {
  console.log(' ⚠️  ONE OR MORE TEST SUITES ENCOUNTERED FAILURES              ');
  console.log('===============================================================');
  process.exit(1);
}
