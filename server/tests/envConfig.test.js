import assert from 'node:assert/strict';
import test from 'node:test';
import { getEnvConfig, isValidMongoUri, validateStartupEnv } from '../src/config/env.js';

const VALID_ENV = {
  MONGODB_URI: 'mongodb://localhost:27017/kdwa',
  JWT_SECRET: 'a-very-strong-secret-key-at-least-32-chars!',
};

test('getEnvConfig returns expected defaults and trims configured values', () => {
  const cfg = getEnvConfig({ PORT: '5050', TRUST_PROXY: '1', CLIENT_URL: ' https://wushu.example ' });
  assert.equal(cfg.port, 5050);
  assert.equal(cfg.trustProxy, 1);
  assert.equal(cfg.clientUrl, 'https://wushu.example');
  assert.equal(cfg.jwtExpiresIn, '8h');
  assert.equal(cfg.cloudinary.uploadFolder, 'kdwa-gallery');
});

test('isValidMongoUri accepts valid mongodb:// and mongodb+srv:// URIs regardless of length', () => {
  assert.equal(isValidMongoUri('mongodb://localhost/a'), true);
  assert.equal(isValidMongoUri('mongodb+srv://user:pass@cluster.mongodb.net/kdwa'), true);
  assert.equal(isValidMongoUri('https://example.com'), false);
  assert.equal(isValidMongoUri(''), false);
});

test('validateStartupEnv enforces valid MONGODB_URI and 32+ char JWT_SECRET without leaking secrets', () => {
  assert.throws(
    () => validateStartupEnv({ ...VALID_ENV, MONGODB_URI: 'http://bad-uri' }),
    /MONGODB_URI must be configured/i,
  );

  const shortSecret = 'too-short-secret';
  assert.throws(
    () => validateStartupEnv({ ...VALID_ENV, JWT_SECRET: shortSecret }),
    (err) => /JWT_SECRET must be configured/i.test(err.message) && !err.message.includes(shortSecret),
  );

  assert.throws(() => validateStartupEnv({ ...VALID_ENV, TRUST_PROXY: 'invalid' }), /Invalid TRUST_PROXY value/i);

  const ok = validateStartupEnv({
    MONGODB_URI: 'mongodb://localhost/a',
    JWT_SECRET: VALID_ENV.JWT_SECRET,
  });
  assert.equal(ok.mongodbUri, 'mongodb://localhost/a');
  assert.equal(ok.cloudinary.cloudName, '');
  assert.equal(ok.resendApiKey, '');
});
