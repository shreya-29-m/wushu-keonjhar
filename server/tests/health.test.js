import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { errorHandler } from '../src/middleware/errorHandler.js';

process.env.CLIENT_URL = 'http://localhost:5173';
const { default: app } = await import('../src/app.js');

function startTestServer() {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('GET /api/health returns status ok and disconnected when no database is connected', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.db, 'disconnected');
  } finally {
    server.close();
  }
});

test('CORS, JSON payload limit, and malformed JSON error responses behave as configured', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const corsRes = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'http://localhost:5173' },
    });
    assert.equal(corsRes.headers.get('access-control-allow-origin'), 'http://localhost:5173');

    const oversized = JSON.stringify({ payload: 'x'.repeat(120 * 1024) });
    const limitRes = await fetch(`${baseUrl}/api/health`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: oversized,
    });
    assert.equal(limitRes.status, 413);
    assert.match(limitRes.headers.get('content-type') || '', /application\/json/);
    const limitBody = await limitRes.json();
    assert.match(limitBody.error, /100kb/i);

    const invalidJsonRes = await fetch(`${baseUrl}/api/health`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"broken":',
    });
    assert.equal(invalidJsonRes.status, 400);
    assert.match(invalidJsonRes.headers.get('content-type') || '', /application\/json/);
    const invalidJsonBody = await invalidJsonRes.json();
    assert.match(invalidJsonBody.error, /invalid json/i);
  } finally {
    server.close();
  }
});

test('Unknown routes return consistent JSON 404 responses', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const res = await fetch(`${baseUrl}/api/non-existent-route`);
    assert.equal(res.status, 404);
    assert.match(res.headers.get('content-type') || '', /application\/json/);
    const body = await res.json();
    assert.match(body.error, /not found/i);
  } finally {
    server.close();
  }
});

test('errorHandler handles client errors, redacts 500 errors, and delegates when headersSent', () => {
  function createMockRes(headersSent = false) {
    return {
      headersSent,
      statusCode: null,
      payload: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        this.payload = body;
        return this;
      },
    };
  }

  const clientRes = createMockRes(false);
  const clientErr = Object.assign(new Error('Validation failed.'), { statusCode: 422 });
  errorHandler(clientErr, {}, clientRes, () => {});
  assert.equal(clientRes.statusCode, 422);
  assert.deepEqual(clientRes.payload, { error: 'Validation failed.' });

  const validationRes = createMockRes(false);
  const mongooseValidationErr = Object.assign(new Error('headline is required.'), { name: 'ValidationError' });
  errorHandler(mongooseValidationErr, {}, validationRes, () => {});
  assert.equal(validationRes.statusCode, 400);
  assert.deepEqual(validationRes.payload, { error: 'headline is required.' });

  const detailedValidationRes = createMockRes(false);
  const detailedErr = Object.assign(new Error('NewsItem validation failed: raw internal text'), {
    name: 'ValidationError',
    errors: {
      headline: { kind: 'maxlength', properties: { maxlength: 160 } },
      messageBody: { kind: 'minlength', properties: { minlength: 10 } },
    },
  });
  errorHandler(detailedErr, {}, detailedValidationRes, () => {});
  assert.equal(detailedValidationRes.statusCode, 400);
  assert.deepEqual(detailedValidationRes.payload, {
    error: 'headline: must be at most 160 characters. messageBody: must be at least 10 characters.',
  });

  const serverRes = createMockRes(false);
  const outOfRangeRes = createMockRes(false);
  const originalConsoleError = console.error;
  console.error = () => {};
  try {
    errorHandler(new Error('Sensitive DB stack detail'), {}, serverRes, () => {});
    errorHandler(Object.assign(new Error('Out of range status'), { statusCode: 700 }), {}, outOfRangeRes, () => {});
  } finally {
    console.error = originalConsoleError;
  }
  assert.equal(serverRes.statusCode, 500);
  assert.deepEqual(serverRes.payload, { error: 'Internal server error.' });
  assert.equal(outOfRangeRes.statusCode, 500);
  assert.deepEqual(outOfRangeRes.payload, { error: 'Internal server error.' });

  let delegatedErr = null;
  const sentRes = createMockRes(true);
  const passErr = new Error('After stream started');
  errorHandler(passErr, {}, sentRes, (err) => {
    delegatedErr = err;
  });
  assert.equal(delegatedErr, passErr);
  assert.equal(sentRes.statusCode, null);
});
