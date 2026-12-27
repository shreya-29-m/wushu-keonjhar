import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { signAuthToken } from '../src/middleware/auth.js';
import DojoRequest from '../src/models/DojoRequest.js';
import { buildDojoRecordFromRequest } from '../src/routes/adminDojoRequests.js';

const TEST_SECRET = 'test-jwt-secret';

function startDojoRequestTestServer() {
  const savedRequests = [];
  const publishedDojos = [];
  const users = new Map([
    [
      'u-view',
      {
        id: 'u-view',
        email: 'viewer@keonjharwushu.org',
        role: 'district_admin',
        permissions: ['dojos.view'],
        isActive: true,
      },
    ],
    [
      'u-edit',
      {
        id: 'u-edit',
        email: 'editor@keonjharwushu.org',
        role: 'district_admin',
        permissions: ['dojos.view', 'dojos.edit', 'dojos.create'],
        isActive: true,
      },
    ],
  ]);

  const app = createApp({
    authDeps: { jwtSecret: TEST_SECRET, findUserById: async (id) => users.get(id) || null },
    dojoRequestDeps: {
      createRequest: async (data) => {
        const doc = new DojoRequest(data);
        await doc.validate();
        const record = { ...doc.toObject(), submittedAt: new Date('2026-12-15T10:00:00.000Z') };
        savedRequests.push(record);
        return record;
      },
    },
    adminDeps: {
      dojoRequestStore: {
        list: async () => savedRequests,
        findById: async (id) => savedRequests.find((r) => r.id === id) || null,
        updateById: async (id, payload) => {
          const idx = savedRequests.findIndex((r) => r.id === id);
          if (idx === -1) return null;
          savedRequests[idx] = { ...savedRequests[idx], ...payload, id };
          return savedRequests[idx];
        },
        setStatus: async (id, { status, adminNotes, reviewedBy }) => {
          const item = savedRequests.find((r) => r.id === id);
          if (!item) return null;
          item.status = status;
          item.adminNotes = adminNotes;
          item.reviewedBy = reviewedBy;
          return item;
        },
        publishToDojo: async (req) => {
          const dojo = buildDojoRecordFromRequest(req);
          req.publishedDojoId = dojo.id;
          publishedDojos.push(dojo);
          return dojo;
        },
        deleteById: async (id) => {
          const idx = savedRequests.findIndex((r) => r.id === id);
          if (idx === -1) return null;
          const [removed] = savedRequests.splice(idx, 1);
          return removed;
        },
      },
    },
  });

  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, savedRequests, publishedDojos, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

const VALID_ENQUIRY = {
  dojoName: 'Champua Wushu Academy',
  districtLocation: 'Champua, Keonjhar',
  fullAddress: 'Main Road Indoor Hall, Champua 758041',
  headCoachName: 'Ramesh Chandra Patra',
  contactPhone: '+91 9861234567',
  email: '',
  comment: 'Morning and evening batches active since 2021.',
};

test('DojoRequest model validates required contact fields, phone format, and optional email/comment', async () => {
  const validWithoutEmail = new DojoRequest({ id: 'dojo-req-valid', ...VALID_ENQUIRY });
  await validWithoutEmail.validate();

  const badPhone = new DojoRequest({ id: 'dojo-req-bad', ...VALID_ENQUIRY, contactPhone: '12345' });
  await assert.rejects(
    () => badPhone.validate(),
    (err) => Boolean(err?.errors.contactPhone),
  );

  const badEmail = new DojoRequest({ id: 'dojo-req-email', ...VALID_ENQUIRY, email: 'not-an-email' });
  await assert.rejects(
    () => badEmail.validate(),
    (err) => Boolean(err?.errors.email),
  );
});

test('POST /api/dojo-requests validates fields, saves pending enquiry with comment, and rate-limits after 5 attempts', async () => {
  const { server, savedRequests, baseUrl } = await startDojoRequestTestServer();
  try {
    const missingCoachRes = await fetch(`${baseUrl}/api/dojo-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...VALID_ENQUIRY, headCoachName: '' }),
    });
    assert.equal(missingCoachRes.status, 400);

    for (let i = 0; i < 4; i += 1) {
      const okRes = await fetch(`${baseUrl}/api/dojo-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(VALID_ENQUIRY),
      });
      assert.equal(okRes.status, 201);
      const body = await okRes.json();
      assert.equal(body.submitted, true);
      assert.equal(body.status, 'pending');
    }
    assert.equal(savedRequests.length, 4);
    assert.equal(savedRequests[0].comment, VALID_ENQUIRY.comment);

    const limitedRes = await fetch(`${baseUrl}/api/dojo-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(VALID_ENQUIRY),
    });
    assert.equal(limitedRes.status, 429);
  } finally {
    server.close();
  }
});

test('Admin /api/admin/dojo-requests enforces permissions, review status, and approval before publish', async () => {
  const { server, savedRequests, publishedDojos, baseUrl } = await startDojoRequestTestServer();
  try {
    await fetch(`${baseUrl}/api/dojo-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...VALID_ENQUIRY, email: 'coach@champua.org' }),
    });
    const reqId = savedRequests[0].id;

    const viewerToken = signAuthToken(
      { id: 'u-view', role: 'district_admin', permissions: ['dojos.view'] },
      { jwtSecret: TEST_SECRET },
    );
    const editorToken = signAuthToken(
      { id: 'u-edit', role: 'district_admin', permissions: ['dojos.view', 'dojos.edit', 'dojos.create'] },
      { jwtSecret: TEST_SECRET },
    );

    const listRes = await fetch(`${baseUrl}/api/admin/dojo-requests`, {
      headers: { Authorization: `Bearer ${viewerToken}` },
    });
    assert.equal(listRes.status, 200);
    assert.equal((await listRes.json()).length, 1);

    const forbiddenEdit = await fetch(`${baseUrl}/api/admin/dojo-requests/${reqId}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${viewerToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'approved' }),
    });
    assert.equal(forbiddenEdit.status, 403);

    const reviewedRes = await fetch(`${baseUrl}/api/admin/dojo-requests/${reqId}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${editorToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'reviewed', adminNotes: 'Called coach' }),
    });
    assert.equal(reviewedRes.status, 200);

    const publishBeforeApprove = await fetch(`${baseUrl}/api/admin/dojo-requests/${reqId}/publish`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${editorToken}` },
    });
    assert.equal(publishBeforeApprove.status, 400);

    await fetch(`${baseUrl}/api/admin/dojo-requests/${reqId}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${editorToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'approved', adminNotes: 'Verified over phone' }),
    });

    const publishApproved = await fetch(`${baseUrl}/api/admin/dojo-requests/${reqId}/publish`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${editorToken}` },
    });
    assert.equal(publishApproved.status, 201);
    const pubJson = await publishApproved.json();
    assert.equal(pubJson.published, true);
    assert.equal(publishedDojos.length, 1);
    const createdDojo = publishedDojos[0];
    assert.equal(createdDojo.isVisible, false);
    assert.equal(createdDojo.dojoPhoto, '');
    assert.equal(createdDojo.shortMapLabel, '');
    assert.equal(createdDojo.pinLabel, '');
    assert.equal(createdDojo.headCoachId, '');
    assert.deepEqual(createdDojo.trainingStyles, []);
    assert.equal(createdDojo.headCoachName, undefined);
    assert.match(createdDojo.internalCoachNote, /Ramesh Chandra Patra/);
  } finally {
    server.close();
  }
});
