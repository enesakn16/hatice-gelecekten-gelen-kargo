const JSON_HEADERS = { 'content-type': 'application/json; charset=utf-8' };

function json(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...JSON_HEADERS, ...extraHeaders }
  });
}

function corsHeaders(origin) {
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type, x-notification-key',
    'access-control-max-age': '86400',
    vary: 'Origin'
  };
}

export function validateConfiguration(env) {
  const required = ['ALLOWED_ORIGIN', 'NOTIFICATION_KEY', 'NTFY_BASE_URL', 'NTFY_TOPIC', 'NTFY_TOKEN'];
  const missing = required.filter((key) => !env[key]?.trim());
  return { valid: missing.length === 0, missing };
}

export function validatePayload(payload) {
  if (!payload || payload.event !== 'attention-request') return false;
  if (typeof payload.message !== 'string') return false;
  const message = payload.message.trim();
  return message.length >= 1 && message.length <= 240;
}

export async function handleRequest(request, env, fetchImpl = fetch) {
  const config = validateConfiguration(env);
  if (!config.valid) return json({ error: 'gateway_not_configured', missing: config.missing }, 503);

  const origin = request.headers.get('origin') || '';
  const cors = corsHeaders(env.ALLOWED_ORIGIN);

  if (request.method === 'OPTIONS') {
    return origin === env.ALLOWED_ORIGIN
      ? new Response(null, { status: 204, headers: cors })
      : json({ error: 'forbidden_origin' }, 403);
  }

  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405, cors);
  if (origin !== env.ALLOWED_ORIGIN) return json({ error: 'forbidden_origin' }, 403);
  if (request.headers.get('x-notification-key') !== env.NOTIFICATION_KEY) {
    return json({ error: 'unauthorized' }, 401, cors);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ error: 'invalid_json' }, 400, cors);
  }

  if (!validatePayload(payload)) return json({ error: 'invalid_payload' }, 400, cors);

  const baseUrl = env.NTFY_BASE_URL.replace(/\/$/, '');
  const upstream = await fetchImpl(`${baseUrl}/${encodeURIComponent(env.NTFY_TOPIC)}`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${env.NTFY_TOKEN}`,
      title: 'Hatice seni çağırıyor ♥',
      priority: '5',
      tags: 'heart,rotating_light'
    },
    body: payload.message.trim()
  });

  if (!upstream.ok) return json({ error: 'notification_upstream_failed' }, 502, cors);
  return json({ delivered: true }, 202, cors);
}

export default {
  fetch(request, env) {
    return handleRequest(request, env);
  }
};
