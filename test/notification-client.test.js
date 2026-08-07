import test from 'node:test';
import assert from 'node:assert/strict';
import { sendAttentionRequest, validateNotificationConfig } from '../notification-client.js';

const config = {
  endpoint: 'https://gateway.example.com/notify',
  clientKey: 'public-client-key'
};

test('yalnızca HTTPS gateway yapılandırmasını kabul eder', () => {
  assert.equal(validateNotificationConfig(config), true);
  assert.equal(validateNotificationConfig({ ...config, endpoint: 'http://gateway.example.com/notify' }), false);
  assert.equal(validateNotificationConfig({ ...config, endpoint: 'javascript:alert(1)' }), false);
  assert.equal(validateNotificationConfig({ endpoint: config.endpoint, clientKey: '   ' }), false);
  assert.equal(validateNotificationConfig(null), false);
});

test('attention-request olayını gateway üzerinden gönderir', async () => {
  let captured;
  const response = await sendAttentionRequest(config, {
    message: '  Beni ara ♥  ',
    fetchImpl: async (url, options) => {
      captured = { url, options };
      return new Response(null, { status: 202 });
    }
  });

  assert.equal(response.status, 202);
  assert.equal(captured.url, config.endpoint);
  assert.equal(captured.options.method, 'POST');
  assert.equal(captured.options.headers['x-notification-key'], config.clientKey);
  assert.deepEqual(JSON.parse(captured.options.body), {
    event: 'attention-request',
    message: 'Beni ara ♥'
  });
});

test('eksik yapılandırmada ağ isteği yapmadan güvenli biçimde durur', async () => {
  let called = false;

  await assert.rejects(
    sendAttentionRequest({}, {
      fetchImpl: async () => {
        called = true;
        return new Response(null, { status: 202 });
      }
    }),
    /notification_gateway_not_configured/
  );

  assert.equal(called, false);
});

test('gateway hatasını başarılı gibi göstermez', async () => {
  await assert.rejects(
    sendAttentionRequest(config, {
      fetchImpl: async () => new Response(null, { status: 502 })
    }),
    /notification_gateway_failed:502/
  );
});
