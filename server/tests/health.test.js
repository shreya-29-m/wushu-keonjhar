import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';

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

test('CORS and JSON payload limit middleware behave as configured', async () => {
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
  } finally {
    server.close();
  }
});
