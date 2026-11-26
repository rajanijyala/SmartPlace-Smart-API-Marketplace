const test = require('node:test');
const assert = require('node:assert/strict');

const { generateSecureApiKey, hashApiKey } = require('../utils/apiKeyUtils');
const { isValidEmail, isValidObjectId, sanitizePositiveInt } = require('../utils/validators');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { notFoundHandler, errorHandler } = require('../middleware/errorMiddleware');
const { buildSimulatedGatewayResponse } = require('../services/gatewaySimulatorService');
const { API_CATEGORIES } = require('../models/API');
const { sampleApis } = require('../seed/seedData');

function createMockRes() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('apiKeyUtils generates prefixed unique keys and deterministic SHA-256 hashes', () => {
  const k1 = generateSecureApiKey();
  const k2 = generateSecureApiKey();

  assert.match(k1.rawKey, /^sp_live_[a-f0-9]{48}$/);
  assert.notEqual(k1.rawKey, k2.rawKey);
  assert.equal(k1.keyHash, hashApiKey(k1.rawKey));
  assert.equal(k1.keyHash.length, 64);
  assert.ok(k1.maskedKey.startsWith('sp_live_'));
  assert.ok(k1.maskedKey.includes('•'));
  assert.ok(k1.maskedKey.endsWith(k1.rawKey.slice(-4)));
});

test('validators check emails, ObjectIds, and bounded positive integers', () => {
  assert.equal(isValidEmail('dev@smartplace.edu'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidObjectId('507f1f77bcf86cd799439011'), true);
  assert.equal(isValidObjectId('not-an-id'), false);
  assert.equal(sanitizePositiveInt('25', 10, 50), 25);
  assert.equal(sanitizePositiveInt('999', 10, 50), 50);
  assert.equal(sanitizePositiveInt('-5', 10, 50), 10);
});

test('protect rejects missing Bearer token with 401', async () => {
  const res = createMockRes();
  let nextCalled = false;
  await protect({ headers: {} }, res, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.success, false);
});

test('adminOnly enforces 401 unauthenticated, 403 non-admin, and allows admin', () => {
  const res1 = createMockRes();
  adminOnly({}, res1, () => {});
  assert.equal(res1.statusCode, 401);

  const res2 = createMockRes();
  adminOnly({ user: { role: 'developer' } }, res2, () => {});
  assert.equal(res2.statusCode, 403);

  const res3 = createMockRes();
  let allowed = false;
  adminOnly({ user: { role: 'admin' } }, res3, () => {
    allowed = true;
  });
  assert.equal(allowed, true);
});

test('errorMiddleware handles 404, malformed JSON 400, and hides 500 internals in production', () => {
  const res404 = createMockRes();
  notFoundHandler({ method: 'GET', originalUrl: '/api/missing' }, res404);
  assert.equal(res404.statusCode, 404);

  const jsonErr = new SyntaxError('Unexpected token');
  jsonErr.status = 400;
  jsonErr.body = '{bad';
  const res400 = createMockRes();
  errorHandler(jsonErr, {}, res400, () => {});
  assert.equal(res400.statusCode, 400);

  const prevEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  const res500 = createMockRes();
  errorHandler(new Error('sensitive internal trace'), {}, res500, () => {});
  process.env.NODE_ENV = prevEnv;
  assert.equal(res500.statusCode, 500);
  assert.equal(res500.body.message, 'Internal server error');
});

test('seedData defines 16 unique demonstration APIs covering all 10 categories', () => {
  assert.ok(sampleApis.length >= 16);
  const slugs = new Set(sampleApis.map((a) => a.slug));
  assert.equal(slugs.size, sampleApis.length);
  const categoriesCovered = new Set(sampleApis.map((a) => a.category));
  for (const category of API_CATEGORIES) {
    assert.ok(categoriesCovered.has(category), `Missing category: ${category}`);
  }
  assert.ok(sampleApis.every((a) => a.isSampleDemo === true));
});

test('gatewaySimulatorService returns realistic simulated responses for demo APIs', () => {
  const weather = sampleApis.find((a) => a.slug === 'weather-pulse-forecast');
  const payflow = sampleApis.find((a) => a.slug === 'payflow-sandbox-checkout');
  const novamind = sampleApis.find((a) => a.slug === 'novamind-text-summarizer');

  const wRes = buildSimulatedGatewayResponse(weather, { query: { city: 'Pune', units: 'metric' } });
  assert.equal(wRes.isSampleDemo, true);
  assert.equal(wRes.data.city, 'Pune');

  const pRes = buildSimulatedGatewayResponse(payflow, { body: { amount: 1000, currency: 'usd' } });
  assert.equal(pRes.data.currency, 'USD');
  assert.equal(pRes.data.platformFee, 20);

  const nRes = buildSimulatedGatewayResponse(novamind, {
    body: { text: 'SmartPlace simplifies centralized API discovery and management for students.' },
  });
  assert.ok(nRes.data.wordCount > 0);
  assert.equal(nRes.data.sentiment, 'Positive');
});
