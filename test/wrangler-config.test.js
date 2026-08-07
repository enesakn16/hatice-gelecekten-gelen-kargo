import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const configPath = new URL('../worker/wrangler.toml', import.meta.url);

async function loadConfig() {
  return readFile(configPath, 'utf8');
}

test('worker deployment config points to the notification gateway entrypoint', async () => {
  const config = await loadConfig();
  assert.match(config, /^main = "notification-gateway\.js"$/m);
  assert.match(config, /^workers_dev = true$/m);
  assert.match(config, /^ALLOWED_ORIGIN = "https:\/\/enesakn16\.github\.io"$/m);
});

test('worker deployment config never commits notification credentials', async () => {
  const config = await loadConfig();
  assert.doesNotMatch(config, /^NTFY_TOPIC\s*=/m);
  assert.doesNotMatch(config, /^NTFY_TOKEN\s*=/m);
  assert.doesNotMatch(config, /^NOTIFICATION_KEY\s*=/m);
});
