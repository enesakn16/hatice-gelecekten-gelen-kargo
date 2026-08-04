import test from 'node:test';
import assert from 'node:assert/strict';
import { handleRequest, validateConfiguration, validatePayload } from '../worker/notification-gateway.js';

const env = {
  ALLOWED_ORIGIN: 'https://enesakn16.github.io',
  NOTIFICATION_KEY: 'test-key',
  NTFY_BASE_URL: 'https://ntfy.example.com',
  NTFY_TOPIC: 'private-topic',
  NTFY_TOKEN: 'secret-token'
};

function request(body, overrides = {}) {
  return new Request('https://gateway.example.com/notify', {
    method: overrides.method || 'POST',
    headers: {
      origin: overrides.origin || env.ALLOWED_ORIGIN,
      'content-type': 'application/json',
      'x-notification-key': overrides.key ?? env.NOTIFICATION_KEY
    },
    body: overrides.method === 'OPTIONS' ? undefined : body
  });
}

test('eksik ortam değişkenlerini raporlar', () => {
  assert.deepEqual(validateConfiguration({}), {
    valid: false,
    missing: ['ALLOWED_ORIGIN', 'NOTIFICATION_KEY', 'NTFY_BASE_URL', 'NTFY_TOPIC', 'NTFY_TOKEN']
  });
});

test('yalnızca sınırlı attention-request mesajlarını kabul eder', () => {
  assert.equal(validatePayload({ event: 'attention-request', message: 'Ara beni' }), true);
  assert.equal(validatePayload({ event: 'other', message: 'Ara beni' }), false);
  assert.equal(validatePayload({ event: 'attention-request', message: 'x'.repeat(241) }), false);
});

test('yanlış origin isteğini reddeder', async () => {
  const response = await handleRequest(request('{}', { origin: 'https://attacker.example' }), env);
  assert.equal(response.status, 403);
});

test('yanlış bildirim anahtarını reddeder', async () => {
  const response = await handleRequest(request('{}', { key: 'wrong' }), env);
  assert.equal(response.status, 401);
});

test('geçerli isteği yetkili ntfy sunucusuna iletir', async () => {
  let captured;
  const fakeFetch = async (url, options) => {
    captured = { url, options };
    return new Response(null, { status: 200 });
  };

  const response = await handleRequest(
    request(JSON.stringify({ event: 'attention-request', message: '  Beni ara ♥  ' })),
    env,
    fakeFetch
  );

  assert.equal(response.status, 202);
  assert.equal(captured.url, 'https://ntfy.example.com/private-topic');
  assert.equal(captured.options.headers.authorization, 'Bearer secret-token');
  assert.equal(captured.options.body, 'Beni ara ♥');
});

test('ntfy hatasını başarılı gibi göstermez', async () => {
  const response = await handleRequest(
    request(JSON.stringify({ event: 'attention-request', message: 'Beni ara' })),
    env,
    async () => new Response(null, { status: 500 })
  );
  assert.equal(response.status, 502);
});
