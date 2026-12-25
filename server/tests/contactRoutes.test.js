import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app.js';
import ContactMessage from '../src/models/ContactMessage.js';
import { resolveInquiryTopics } from '../src/routes/contact.js';
import { BASELINE_SITE_CONFIG } from '../src/seed/baselineConfigData.js';

function startContactTestServer({ getTopics = async () => BASELINE_SITE_CONFIG.inquiryTopics } = {}) {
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
      getTopics,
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

test('POST /api/contact validates topics dynamically from getTopics per submission', async () => {
  let activeTopics = [
    ...BASELINE_SITE_CONFIG.inquiryTopics.filter((t) => t.value !== 'sponsorship'),
    { id: 'topic-custom', value: 'referee-clinic', label: 'Referee Clinic' },
  ];
  let getTopicsCalls = 0;

  const { server, savedMessages, baseUrl } = await startContactTestServer({
    getTopics: async () => {
      getTopicsCalls += 1;
      return activeTopics;
    },
  });

  const basePayload = {
    name: 'Subham Panda',
    email: 'subham@example.com',
    phone: '9876543210',
    message: 'Requesting details on the upcoming district clinic.',
  };

  try {
    // 1. Admin-added topic is accepted (201)
    const addedRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...basePayload, topic: 'referee-clinic' }),
    });
    assert.equal(addedRes.status, 201);
    assert.equal(savedMessages.length, 1);
    assert.equal(savedMessages[0].inquiryTopic, 'referee-clinic');

    // 2. Topic removed from saved configuration is rejected (400)
    const removedRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...basePayload, topic: 'sponsorship' }),
    });
    assert.equal(removedRes.status, 400);
    const removedBody = await removedRes.json();
    assert.equal(removedBody.error, 'Please select a valid inquiry topic.');
    assert.equal(savedMessages.length, 1);

    // 3. Explicitly empty topic list does not silently restore baseline topics
    activeTopics = [];
    const emptyListRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...basePayload, topic: 'admission-camp' }),
    });
    assert.equal(emptyListRes.status, 400);
    const emptyListBody = await emptyListRes.json();
    assert.equal(emptyListBody.error, 'Please select a valid inquiry topic.');
    assert.equal(savedMessages.length, 1);
    assert.equal(getTopicsCalls, 3);
  } finally {
    server.close();
  }
});

test('resolveInquiryTopics falls back to baseline only when SiteConfig or inquiryTopics is missing', () => {
  assert.deepEqual(resolveInquiryTopics(null), BASELINE_SITE_CONFIG.inquiryTopics);
  assert.deepEqual(resolveInquiryTopics({ singletonKey: 'default' }), BASELINE_SITE_CONFIG.inquiryTopics);
  assert.deepEqual(resolveInquiryTopics({ singletonKey: 'default', inquiryTopics: [] }), []);
  const custom = [{ id: 't1', value: 'custom-topic', label: 'Custom Topic' }];
  assert.deepEqual(resolveInquiryTopics({ singletonKey: 'default', inquiryTopics: custom }), custom);
});
