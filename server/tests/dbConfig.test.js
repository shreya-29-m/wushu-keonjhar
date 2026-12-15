import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeMongoUri } from '../src/config/db.js';

test('normalizeMongoUri strips extra leading slashes before the MongoDB database name', () => {
  const doubleSlashSrv =
    'mongodb+srv://user:pass@cluster0.example.mongodb.net//wushu_keonjhar?retryWrites=true&w=majority';
  const normalized = normalizeMongoUri(doubleSlashSrv);
  assert.equal(
    normalized,
    'mongodb+srv://user:pass@cluster0.example.mongodb.net/wushu_keonjhar?retryWrites=true&w=majority',
  );
  assert.equal(new URL(normalized).pathname.slice(1), 'wushu_keonjhar');

  const tripleSlashStandard = 'mongodb://localhost:27017///wushu_keonjhar?authSource=admin';
  assert.equal(normalizeMongoUri(tripleSlashStandard), 'mongodb://localhost:27017/wushu_keonjhar?authSource=admin');

  const multiHost = 'mongodb://u:p@h1:27017,h2:27017//wushu_keonjhar?replicaSet=rs0';
  assert.equal(normalizeMongoUri(multiHost), 'mongodb://u:p@h1:27017,h2:27017/wushu_keonjhar?replicaSet=rs0');

  const alreadyClean = 'mongodb+srv://user:pass@cluster0.example.mongodb.net/wushu_keonjhar?retryWrites=true';
  assert.equal(normalizeMongoUri(alreadyClean), alreadyClean);

  assert.equal(normalizeMongoUri(''), '');
});
