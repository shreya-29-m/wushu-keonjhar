import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app.js';
import ContactMessage from '../src/models/ContactMessage.js';

function startContactTestServer() {
  const savedMessages = [];
  const app = createApp({
    contactDeps: {
      createMessage: async (data) => {
        const record = {
          ...data,
          _id: `msg-${savedMessages.length + 1}`,
          submittedAt: new Date('2026-12-14T12:00:00.000Z'),
        };
        savedMessages.push(record);
        return record;
      },
    },
  });

  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, savedMessages, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('ContactMessage validates required fields, email format, and read-only submittedAt', async () => {
  const valid = new ContactMessage({
    visitorName: 'Aarav Mahanta',
    visitorEmail: 'aarav@example.com',
    visitorPhone: '+91 9876543210',
    inquiryTopic: 'admission-camp',
    messageBody: 'Looking for junior Taolu evening batch timings.',
  });
  await valid.validate();
  assert.ok(valid.submittedAt instanceof Date);

  const badEmail = new ContactMessage({
    visitorName: 'Aarav',
    visitorEmail: 'invalid-email',
    inquiryTopic: 'general',
    messageBody: 'Valid message length here.',
  });
  await assert.rejects(
    () => badEmail.validate(),
    (err) => Boolean(err?.errors.visitorEmail),
  );
});

test('POST /api/contact rejects missing or invalid fields with 400', async () => {
  const { server, savedMessages, baseUrl } = await startContactTestServer();
  try {
    const badRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'bad', topic: 'unknown', message: 'short' }),
    });
    assert.equal(badRes.status, 400);
    const body = await badRes.json();
    assert.ok(body.error);
    assert.equal(savedMessages.length, 0);
  } finally {
    server.close();
  }
});

test('POST /api/contact persists valid messages (201) and rate-limits after 5 requests (429)', async () => {
  const { server, savedMessages, baseUrl } = await startContactTestServer();
  const validPayload = {
    name: 'Subham Panda',
    email: 'subham@example.com',
    phone: '9876543210',
    topic: 'admission-camp',
    message: 'Interested in morning Sanda training at Kalinga Nagar.',
  };

  try {
    for (let i = 0; i < 5; i += 1) {
      const res = await fetch(`${baseUrl}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validPayload),
      });
      assert.equal(res.status, 201);
      const body = await res.json();
      assert.equal(body.sent, true);
      assert.ok(body.submittedAt);
    }
    assert.equal(savedMessages.length, 5);

    const rateLimitedRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload),
    });
    assert.equal(rateLimitedRes.status, 429);
    const limitBody = await rateLimitedRes.json();
    assert.match(limitBody.error, /too many/i);
  } finally {
    server.close();
  }
});
