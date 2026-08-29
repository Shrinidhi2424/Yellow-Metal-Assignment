const { validateLeadPayload } = require('../src/utils/validators');
const { getAllLoanSchemes } = require('../src/config/loanSchemes');

console.log('\n--- [TEST SUITE 3] VALIDATION MATRIX & PAYLOAD INJECTION TESTS ---');

const schemes = getAllLoanSchemes();

let passed = 0;
let failed = 0;

const assertEqual = (label, actual, expected) => {
  if (actual === expected) {
    passed++;
    console.log(`  ✓ ${label}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL ${label}: expected ${expected}, got ${actual}`);
  }
};

const basePayload = {
  customerName: 'Rahul Sharma',
  mobileNumber: '9876543210',
  grossWeightGrams: 50,
  netWeightGrams: 45,
  purityKarat: 22,
  selectedPlanId: 'PLAN_BULLET_01',
};

// 1. Valid baseline payload
const r1 = validateLeadPayload(basePayload, schemes);
assertEqual('Baseline valid payload passes', r1.valid, true);

// 2. Empty Body
const r2 = validateLeadPayload({}, schemes);
assertEqual('Empty object payload rejected', r2.valid, false);

// 3. Customer Name Validations
const r3a = validateLeadPayload({ ...basePayload, customerName: '' }, schemes);
assertEqual('Empty customerName rejected', r3a.valid, false);

const r3b = validateLeadPayload({ ...basePayload, customerName: '   ' }, schemes);
assertEqual('Whitespace-only customerName rejected', r3b.valid, false);

const r3c = validateLeadPayload({ ...basePayload, customerName: 12345 }, schemes);
assertEqual('Non-string customerName rejected', r3c.valid, false);

// 4. Mobile Number Validations
const r4a = validateLeadPayload({ ...basePayload, mobileNumber: '12345' }, schemes);
assertEqual('Short 5-digit mobile rejected', r4a.valid, false);

const r4b = validateLeadPayload({ ...basePayload, mobileNumber: '98765432101' }, schemes);
assertEqual('Long 11-digit mobile rejected', r4b.valid, false);

const r4c = validateLeadPayload({ ...basePayload, mobileNumber: 'abcdefghij' }, schemes);
assertEqual('Alphabetic mobile rejected', r4c.valid, false);

const r4d = validateLeadPayload({ ...basePayload, mobileNumber: ' 9876543210 ' }, schemes);
assertEqual('Trimmed 10-digit mobile accepted', r4d.valid, true);

// 5. Weight Validations & Relationship
const r5a = validateLeadPayload({ ...basePayload, grossWeightGrams: 0 }, schemes);
assertEqual('Zero grossWeightGrams rejected', r5a.valid, false);

const r5b = validateLeadPayload({ ...basePayload, grossWeightGrams: -10 }, schemes);
assertEqual('Negative grossWeightGrams rejected', r5b.valid, false);

const r5c = validateLeadPayload({ ...basePayload, netWeightGrams: 0 }, schemes);
assertEqual('Zero netWeightGrams rejected', r5c.valid, false);

const r5d = validateLeadPayload({ ...basePayload, grossWeightGrams: 40, netWeightGrams: 50 }, schemes);
assertEqual('Net > Gross weight rejected', r5d.valid, false);
assertEqual('Net > Gross flags netWeightGrams field', r5d.errors.some(e => e.field === 'netWeightGrams'), true);

const r5e = validateLeadPayload({ ...basePayload, grossWeightGrams: 45, netWeightGrams: 45 }, schemes);
assertEqual('Net === Gross weight accepted (pure gold jewellery)', r5e.valid, true);

// 6. Karat Purity Validations (Must be 18, 22, 24)
const r6a = validateLeadPayload({ ...basePayload, purityKarat: 18 }, schemes);
assertEqual('18K purity accepted', r6a.valid, true);

const r6b = validateLeadPayload({ ...basePayload, purityKarat: 22 }, schemes);
assertEqual('22K purity accepted', r6b.valid, true);

const r6c = validateLeadPayload({ ...basePayload, purityKarat: 24 }, schemes);
assertEqual('24K purity accepted', r6c.valid, true);

const r6d = validateLeadPayload({ ...basePayload, purityKarat: 20 }, schemes);
assertEqual('Unsupported 20K purity rejected', r6d.valid, false);

const r6e = validateLeadPayload({ ...basePayload, purityKarat: 14 }, schemes);
assertEqual('Unsupported 14K purity rejected', r6e.valid, false);

// 7. Scheme Plan Validations
const r7a = validateLeadPayload({ ...basePayload, selectedPlanId: 'INVALID_SCHEME_XYZ' }, schemes);
assertEqual('Non-existent planId rejected', r7a.valid, false);

const r7b = validateLeadPayload({ ...basePayload, selectedPlanId: 'PLAN_EMI_01' }, schemes);
assertEqual('Valid alternative planId (PLAN_EMI_01) accepted', r7b.valid, true);

// 8. Client Injection Resistance Test
const clientInjectedPayload = {
  ...basePayload,
  maxEligibleLoanINR: 999999999,
  pureGoldWeightGrams: 999999,
  goldPricePerGramUsed: 99999,
  status: 'APPROVED',
  applicationId: 'FORGED-APP-ID',
};
const r8 = validateLeadPayload(clientInjectedPayload, schemes);
assertEqual('Client injection payload passes validator without failing valid fields', r8.valid, true);

console.log(`[Summary] Passed: ${passed}, Failed: ${failed}`);
if (failed > 0) process.exit(1);
