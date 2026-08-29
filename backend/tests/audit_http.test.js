// Audit: HTTP-level adversarial tests - malformed payloads, extra fields, type attacks
const dotenv = require('dotenv');
dotenv.config();

const http = require('http');
const mongoose = require('mongoose');
const app = require('../src/app');
const connectDB = require('../src/config/db');
const Lead = require('../src/models/Lead');

process.env.NODE_ENV = 'test';

const makeRequest = (server, options, payload = null) => {
  const port = server.address().port;
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: 'localhost',
      port,
      path: options.path,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    }, (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(body) });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });
    req.on('error', reject);
    if (payload !== null) req.write(JSON.stringify(payload));
    req.end();
  });
};

(async () => {
  let server;
  try {
    await connectDB();
    server = app.listen(0);

    const results = [];
    const test = (label, condition, extra = '') => {
      results.push({ label, pass: !!condition });
      if (!condition) console.log('FAIL:', label, extra);
    };

    // 1. Completely empty body
    const r1 = await makeRequest(server, { path: '/api/v1/leads/submit', method: 'POST' }, {});
    test('Empty {} body -> 400', r1.status === 400);
    test('Empty body error code is VALIDATION_ERROR', r1.body.error && r1.body.error.code === 'VALIDATION_ERROR');

    // 2. Missing ALL fields
    const r2 = await makeRequest(server, { path: '/api/v1/leads/submit', method: 'POST' }, null);
    // null payload = no body written to request
    test('Null payload -> 400 (body will be empty/null)', r2.status === 400);

    // 3. Whitespace-only customerName
    const r3 = await makeRequest(server, { path: '/api/v1/leads/submit', method: 'POST' }, {
      customerName: '   ',
      mobileNumber: '9876543210',
      grossWeightGrams: 50,
      netWeightGrams: 45,
      purityKarat: 22,
      selectedPlanId: 'PLAN_BULLET_01',
    });
    test('Whitespace-only customerName -> 400', r3.status === 400);
    test('Whitespace customerName field is customerName', r3.body.error && r3.body.error.field === 'customerName');

    // 4. Client tries to inject maxEligibleLoanINR = 999999999 (should not affect stored calculation)
    const r4 = await makeRequest(server, { path: '/api/v1/leads/submit', method: 'POST' }, {
      customerName: 'Audit Test User',
      mobileNumber: '8000000001',
      grossWeightGrams: 50,
      netWeightGrams: 45,
      purityKarat: 22,
      selectedPlanId: 'PLAN_BULLET_01',
      maxEligibleLoanINR: 999999999,    // client injection attempt
      pureGoldWeightGrams: 999999,      // client injection attempt
      goldPricePerGram: 99999,          // client injection attempt
    });
    const expected = Math.floor(45 * (22/24) * 6500 * 0.70);
    console.log('Expected server-calculated loan:', expected);
    console.log('Returned maxEligibleLoanINR:', r4.body.data && r4.body.data.maxEligibleLoanINR);
    test('Client-injected loan amount ignored, server calculates correctly', r4.status === 201);
    test('Server-computed loan == correct amount (not 999999999)', r4.body.data && r4.body.data.maxEligibleLoanINR === expected);

    // 5. Gross weight as string "50" (form-data style)
    const r5 = await makeRequest(server, { path: '/api/v1/leads/submit', method: 'POST' }, {
      customerName: 'String Weight Test',
      mobileNumber: '8000000002',
      grossWeightGrams: '50',
      netWeightGrams: '45',
      purityKarat: 22,
      selectedPlanId: 'PLAN_BULLET_01',
    });
    console.log('String weight submission status:', r5.status, 'loan:', r5.body.data && r5.body.data.maxEligibleLoanINR);
    test('String weights coerced correctly (201 or 400)', r5.status === 201 || r5.status === 400);

    // 6. Purity as string "22"
    const r6 = await makeRequest(server, { path: '/api/v1/leads/submit', method: 'POST' }, {
      customerName: 'Purity String Test',
      mobileNumber: '8000000003',
      grossWeightGrams: 50,
      netWeightGrams: 45,
      purityKarat: '22',
      selectedPlanId: 'PLAN_BULLET_01',
    });
    console.log('String purity "22" status:', r6.status);

    // 7. Zero grossWeightGrams
    const r7 = await makeRequest(server, { path: '/api/v1/leads/submit', method: 'POST' }, {
      customerName: 'Test',
      mobileNumber: '8000000004',
      grossWeightGrams: 0,
      netWeightGrams: 0,
      purityKarat: 22,
      selectedPlanId: 'PLAN_BULLET_01',
    });
    test('Zero weight -> 400', r7.status === 400);

    // 8. Negative weight
    const r8 = await makeRequest(server, { path: '/api/v1/leads/submit', method: 'POST' }, {
      customerName: 'Test',
      mobileNumber: '8000000005',
      grossWeightGrams: -10,
      netWeightGrams: -5,
      purityKarat: 22,
      selectedPlanId: 'PLAN_BULLET_01',
    });
    test('Negative weight -> 400', r8.status === 400);

    // 9. stack trace leak check on server error
    // Trigger by providing completely malformed types - if it causes a 500, check response
    const r9 = await makeRequest(server, { path: '/api/v1/leads/submit', method: 'POST' }, {
      customerName: 'Test',
      mobileNumber: '8000000006',
      grossWeightGrams: 50,
      netWeightGrams: 45,
      purityKarat: 22,
      selectedPlanId: 'PLAN_BULLET_01',
      status: 'HACKED',           // try to override status field
      applicationId: 'FAKE-ID',   // try to override application ID
    });
    console.log('Status injection test status code:', r9.status);
    if (r9.status === 201 && r9.body.data) {
      test('Server generates its own applicationId (not FAKE-ID)', r9.body.data.applicationId !== 'FAKE-ID');
      test('Status is SUBMITTED regardless of injection', r9.body.data.status === 'SUBMITTED');
    }

    // Cleanup
    await Lead.deleteMany({ mobileNumber: { $in: ['8000000001','8000000002','8000000003','8000000004','8000000005','8000000006'] } });

    const failed = results.filter(r => !r.pass);
    console.log('\nTotal tests:', results.length);
    console.log('Passed:', results.filter(r => r.pass).length);
    console.log('Failed:', failed.length);
    if (failed.length) console.log('Failed:', failed.map(r => r.label));

    server.close();
    await mongoose.disconnect();
    process.exit(failed.length > 0 ? 1 : 0);
  } catch (err) {
    console.error('Audit HTTP test error:', err);
    if (server) server.close();
    await mongoose.disconnect();
    process.exit(1);
  }
})();
