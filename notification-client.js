const DEFAULT_MESSAGE = 'Hatice’nin canı sıkıldı. Gelecekten acil ilgi, sevgi ve bıdı bıdı desteği gerekiyor.';

export function validateNotificationConfig(config) {
  if (!config || typeof config !== 'object') return false;

  const endpoint = typeof config.endpoint === 'string' ? config.endpoint.trim() : '';
  const clientKey = typeof config.clientKey === 'string' ? config.clientKey.trim() : '';

  if (!endpoint || !clientKey) return false;

  try {
    const url = new URL(endpoint);
    return url.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function sendAttentionRequest(config, options = {}) {
  if (!validateNotificationConfig(config)) {
    throw new Error('notification_gateway_not_configured');
  }

  const fetchImpl = options.fetchImpl || fetch;
  const message = (options.message || DEFAULT_MESSAGE).trim();
  const response = await fetchImpl(config.endpoint.trim(), {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-notification-key': config.clientKey.trim()
    },
    body: JSON.stringify({
      event: 'attention-request',
      message
    })
  });

  if (!response.ok) {
    throw new Error(`notification_gateway_failed:${response.status}`);
  }

  return response;
}
