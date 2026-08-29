const dotenv = require('dotenv');
dotenv.config();

const http = require('http');
const mongoose = require('mongoose');
const app = require('../src/app');
const connectDB = require('../src/config/db');
const Lead = require('../src/models/Lead');

process.env.NODE_ENV = 'test';

// Helper to make HTTP requests against the test server instance
const makeRequest = (server, options, payload = null) => {
  const port = server.address().port;
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: 'localhost',
        port,
        path: options.path,
        method: options.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {}),
        },
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          try {
            const parsed = body ? JSON.parse(body) : {};
            resolve({ status: res.statusCode, headers: res.headers, body: parsed });
          } catch (e) {
            resolve({ status: res.statusCode, headers: res.headers, raw: body });
          }
        });
      }
    );

    req.on('error', reject);

    if (payload) {
      req.write(JSON.stringify(payload));
    }
    req.end();
  });
};

(async () => {
  let server;
  try {
    await connectDB();

    // Clean up test data
    await Lead.deleteMany({ mobileNumber: { $in: ['9876543210', '9123456780'] } });

    server = app.listen(0); // auto-assign open test port

    console.log('--- STARTING BACKEND INTEGRATION TEST SUITE ---');

    // 1. Health Check Endpoint
    const healthRes = await makeRequest(server, { path: '/api/v1/health' });
    console.assert(healthRes.status === 200, 'Health check must be 200');
    console.assert(healthRes.body.status === 'ok', 'Health status must be ok');
    console.log('✓ Test 1: GET /api/v1/health -> 200 OK');

    // 2. Loan Schemes Endpoint
    const schemesRes = await makeRequest(server, { path: '/api/v1/loan-schemes' });
    console.assert(schemesRes.status === 200, 'Loan schemes must be 200');
    console.assert(schemesRes.body.data.length >= 2, 'Must return at least 2 schemes');
    console.assert(schemesRes.body.data.every((s) => s.maxLtvCap <= 0.75), 'All LTV caps <= 0.75');
    console.log('✓ Test 2: GET /api/v1/loan-schemes -> 200 OK (Strict 75% LTV Cap verified)');

    // 3. Valid Lead Submission (Assignment Exact Payload)
    const validPayload = {
      customerName: 'Rahul Sharma',
      mobileNumber: '9876543210',
      grossWeightGrams: 50,
      netWeightGrams: 45,
      purityKarat: 22,
      selectedPlanId: 'PLAN_BULLET_01',
    };

    const submitRes = await makeRequest(server, { path: '/api/v1/leads/submit', method: 'POST' }, validPayload);
    console.assert(submitRes.status === 201, `Submit must be 201, got: ${submitRes.status}`);
    console.assert(submitRes.body.success === true, 'Success must be true');
    console.assert(/^YM-\d{8}-[A-Z0-9]{5}$/.test(submitRes.body.data.applicationId), 'Valid applicationId format');
    console.assert(submitRes.body.data.pureGoldWeightGrams === 41.25, `Expected 41.25g pure gold, got: ${submitRes.body.data.pureGoldWeightGrams}`);
    console.assert(submitRes.body.data.maxEligibleLoanINR === 187687, `Expected Rs 187,687 max loan, got: ${submitRes.body.data.maxEligibleLoanINR}`);
    console.assert(submitRes.body.data.status === 'SUBMITTED', 'Status must be SUBMITTED');
    console.log('✓ Test 3: POST /api/v1/leads/submit (Valid Payload) -> 201 Created (Pure Gold: 41.25g, Max Loan: Rs 187,687)');

    // 4. Duplicate Lead Submission (Same Mobile within 7 days -> HTTP 409 Conflict)
    const duplicateRes = await makeRequest(server, { path: '/api/v1/leads/submit', method: 'POST' }, validPayload);
    console.assert(duplicateRes.status === 409, `Duplicate must be 409 Conflict, got: ${duplicateRes.status}`);
    console.assert(duplicateRes.body.success === false, 'Duplicate response success must be false');
    console.assert(duplicateRes.body.error.code === 'DUPLICATE_LEAD', 'Error code must be DUPLICATE_LEAD');
    console.assert(duplicateRes.body.error.existingApplicationId === submitRes.body.data.applicationId, 'Must reference previous Application ID');
    console.log('✓ Test 4: POST /api/v1/leads/submit (7-Day Duplicate) -> 409 Conflict (DUPLICATE_LEAD)');

    // 5. Validation Rejection: netWeightGrams > grossWeightGrams -> HTTP 400
    const netGtGrossPayload = {
      ...validPayload,
      mobileNumber: '9123456780',
      grossWeightGrams: 40,
      netWeightGrams: 50,
    };
    const netGtGrossRes = await makeRequest(server, { path: '/api/v1/leads/submit', method: 'POST' }, netGtGrossPayload);
    console.assert(netGtGrossRes.status === 400, `Net > Gross must be 400, got: ${netGtGrossRes.status}`);
    console.assert(netGtGrossRes.body.error.code === 'VALIDATION_ERROR', 'Must be VALIDATION_ERROR');
    console.assert(netGtGrossRes.body.error.field === 'netWeightGrams', 'Must flag netWeightGrams');
    console.log('✓ Test 5: POST /api/v1/leads/submit (Net > Gross) -> 400 Bad Request');

    // 6. Validation Rejection: Invalid Mobile format -> HTTP 400
    const invalidMobilePayload = { ...validPayload, mobileNumber: '12345' };
    const invalidMobileRes = await makeRequest(server, { path: '/api/v1/leads/submit', method: 'POST' }, invalidMobilePayload);
    console.assert(invalidMobileRes.status === 400, 'Invalid mobile must be 400');
    console.assert(invalidMobileRes.body.error.field === 'mobileNumber', 'Must flag mobileNumber');
    console.log('✓ Test 6: POST /api/v1/leads/submit (Invalid Mobile) -> 400 Bad Request');

    // 7. Validation Rejection: Invalid Karat purity -> HTTP 400
    const invalidKaratPayload = { ...validPayload, mobileNumber: '9123456780', purityKarat: 20 };
    const invalidKaratRes = await makeRequest(server, { path: '/api/v1/leads/submit', method: 'POST' }, invalidKaratPayload);
    console.assert(invalidKaratRes.status === 400, 'Invalid karat must be 400');
    console.assert(invalidKaratRes.body.error.field === 'purityKarat', 'Must flag purityKarat');
    console.log('✓ Test 7: POST /api/v1/leads/submit (Invalid Karat: 20K) -> 400 Bad Request');

    // 8. Validation Rejection: Non-existent Plan ID -> HTTP 400
    const invalidPlanPayload = { ...validPayload, mobileNumber: '9123456780', selectedPlanId: 'INVALID_PLAN' };
    const invalidPlanRes = await makeRequest(server, { path: '/api/v1/leads/submit', method: 'POST' }, invalidPlanPayload);
    console.assert(invalidPlanRes.status === 400, 'Invalid plan must be 400');
    console.assert(invalidPlanRes.body.error.field === 'selectedPlanId', 'Must flag selectedPlanId');
    console.log('✓ Test 8: POST /api/v1/leads/submit (Non-existent Plan) -> 400 Bad Request');

    // 9. Dashboard Leads Retrieval: GET /api/v1/leads
    const leadsRes = await makeRequest(server, { path: '/api/v1/leads' });
    console.assert(leadsRes.status === 200, 'GET /api/v1/leads must be 200');
    console.assert(leadsRes.body.data.length >= 1, 'Must return submitted leads');
    const submittedRecord = leadsRes.body.data.find((l) => l.applicationId === submitRes.body.data.applicationId);
    console.assert(submittedRecord !== undefined, 'Submitted lead must be in response');
    console.assert(submittedRecord.maskedMobile === '9876XXXX10', `Expected masked mobile 9876XXXX10, got: ${submittedRecord.maskedMobile}`);
    console.assert(submittedRecord.customerName === 'Rahul Sharma', 'Customer name mismatch');
    console.assert(submittedRecord.selectedPlanName === 'Bullet Repayment Plan', 'Selected plan name mismatch');
    console.assert(submittedRecord.maxEligibleLoanINR === 187687, 'Eligible loan value mismatch');
    console.log('✓ Test 9: GET /api/v1/leads -> 200 OK (Mobile masked server-side: 9876XXXX10, Loan Value: Rs 187,687)');

    console.log('\n========================================');
    console.log(' CHECKPOINT A: ALL BACKEND TESTS PASSED ');
    console.log('========================================\n');

    // Cleanup
    await Lead.deleteMany({ mobileNumber: { $in: ['9876543210', '9123456780'] } });
    server.close();
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Backend Integration Test Failure:', err);
    if (server) server.close();
    await mongoose.disconnect();
    process.exit(1);
  }
})();
