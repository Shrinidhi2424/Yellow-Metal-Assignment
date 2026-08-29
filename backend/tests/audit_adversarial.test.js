const { isValidMobile, isPositiveNumber, isValidPurity, validateLeadPayload } = require('../src/utils/validators');
const { getAllLoanSchemes } = require('../src/config/loanSchemes');
const schemes = getAllLoanSchemes();

const results = [];
const test = (label, condition) => {
  results.push({ label, pass: !!condition });
  if (!condition) console.log('FAIL:', label);
};

// ---- isValidMobile adversarial ----
test('valid 10-digit mobile', isValidMobile('9876543210') === true);
test('9 digits reject', isValidMobile('123456789') === false);
test('11 digits reject', isValidMobile('12345678901') === false);
test('5 digits reject', isValidMobile('12345') === false);
test('alphabetic reject', isValidMobile('abcdefghij') === false);
test('mixed alpha-num reject', isValidMobile('123456789a') === false);
test('leading-trailing space trimmed (should pass)', isValidMobile(' 9876543210 ') === true);
test('null reject', isValidMobile(null) === false);
test('undefined reject', isValidMobile(undefined) === false);
test('float number reject (not integer)', isValidMobile(9876543210.5) === false);
test('integer number 10 digits accept', isValidMobile(9876543210) === true);
test('13 digit string reject', isValidMobile('1234567890123') === false);

// ---- isPositiveNumber adversarial ----
test('positive int', isPositiveNumber(10) === true);
test('positive float', isPositiveNumber(0.001) === true);
test('zero reject', isPositiveNumber(0) === false);
test('negative reject', isPositiveNumber(-1) === false);
test('NaN reject', isPositiveNumber(NaN) === false);
test('Infinity reject', isPositiveNumber(Infinity) === false);
test('string number reject', isPositiveNumber('10') === false);
test('null reject', isPositiveNumber(null) === false);

// ---- isValidPurity adversarial ----
test('18K valid', isValidPurity(18) === true);
test('22K valid', isValidPurity(22) === true);
test('24K valid', isValidPurity(24) === true);
test('17K reject', isValidPurity(17) === false);
test('20K reject', isValidPurity(20) === false);
test('23K reject', isValidPurity(23) === false);
test('25K reject', isValidPurity(25) === false);
test('decimal 22.5 reject', isValidPurity(22.5) === false);
test('null reject — Number(null)=0 fails', isValidPurity(null) === false);

// NOTE: string '22' - Number('22') = 22, which IS in [18, 22, 24], so it passes
const purityStringResult = isValidPurity('22');
console.log('isValidPurity("22") returns:', purityStringResult, '(NOTE: string is converted to number via Number())');

// ---- validateLeadPayload adversarial ----
const emptyBody = validateLeadPayload({}, schemes);
test('empty body returns invalid', emptyBody.valid === false);
test('empty body has errors', emptyBody.errors.length > 0);

const nullBody = validateLeadPayload(null, schemes);
test('null body returns invalid', nullBody.valid === false);

const extraFieldsPayload = validateLeadPayload({
  customerName: 'Test',
  mobileNumber: '9876543210',
  grossWeightGrams: 50,
  netWeightGrams: 45,
  purityKarat: 22,
  selectedPlanId: 'PLAN_BULLET_01',
  maxEligibleLoanINR: 999999999,
  pureGoldWeightGrams: 9999999,
}, schemes);
test('extra client-injected fields do not fail validation', extraFieldsPayload.valid === true);

// string numbers for weight (e.g., from form data)
const grossAsStringPayload = validateLeadPayload({
  customerName: 'Test',
  mobileNumber: '9876543210',
  grossWeightGrams: '50',
  netWeightGrams: '45',
  purityKarat: 22,
  selectedPlanId: 'PLAN_BULLET_01',
}, schemes);
console.log('String numbers for weight valid?', grossAsStringPayload.valid, 'errors:', JSON.stringify(grossAsStringPayload.errors));

const netEqualGross = validateLeadPayload({
  customerName: 'Test',
  mobileNumber: '9876543210',
  grossWeightGrams: 45,
  netWeightGrams: 45,
  purityKarat: 22,
  selectedPlanId: 'PLAN_BULLET_01',
}, schemes);
test('net === gross should be valid', netEqualGross.valid === true);

// zero weight
const zeroWeight = validateLeadPayload({
  customerName: 'Test',
  mobileNumber: '9876543210',
  grossWeightGrams: 0,
  netWeightGrams: 0,
  purityKarat: 22,
  selectedPlanId: 'PLAN_BULLET_01',
}, schemes);
test('zero weight is rejected', zeroWeight.valid === false);

// negative weight
const negativeWeight = validateLeadPayload({
  customerName: 'Test',
  mobileNumber: '9876543210',
  grossWeightGrams: -10,
  netWeightGrams: -5,
  purityKarat: 22,
  selectedPlanId: 'PLAN_BULLET_01',
}, schemes);
test('negative weight is rejected', negativeWeight.valid === false);

// customerName as non-string
const numericName = validateLeadPayload({
  customerName: 12345,
  mobileNumber: '9876543210',
  grossWeightGrams: 50,
  netWeightGrams: 45,
  purityKarat: 22,
  selectedPlanId: 'PLAN_BULLET_01',
}, schemes);
test('numeric customerName rejected (not a string)', numericName.valid === false);

const failed = results.filter(r => !r.pass);
console.log('\nTotal tests:', results.length);
console.log('Passed:', results.filter(r => r.pass).length);
console.log('Failed:', failed.length);
if (failed.length) {
  console.log('Failed tests:', failed.map(r => r.label));
}
