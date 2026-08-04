const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const knowledge = JSON.parse(fs.readFileSync(path.join(root, 'knowledge.json'), 'utf8'));
const server = fs.readFileSync(path.join(root, 'server.js'), 'utf8');

test('knowledge entries have a stable, complete shape', () => {
  const ids = new Set();

  for (const entry of knowledge) {
    assert.match(entry.id, /^[a-z0-9-]+$/);
    assert.ok(!ids.has(entry.id), `duplicate knowledge id: ${entry.id}`);
    ids.add(entry.id);
    assert.ok(entry.topic);
    assert.ok(Array.isArray(entry.keywords) && entry.keywords.length > 0);
    assert.ok(entry.question);
    assert.ok(entry.answer);
  }
});

test('public chatbot knowledge excludes internal implementation details', () => {
  const answers = knowledge.map((entry) => entry.answer).join('\n');
  const confidentialPatterns = [
    /\b(?:STM32|ESP32|RK)\w*\b/i,
    /\b\d+(?:\.\d+)?\s*TOPS\b/i,
    /\b(?:two|three|four|five|\d+)\s+internal\s+fans?\b/i,
    /\bRS-?485\b/i,
    /\b(?:baud|sampling rate|ADC channels?)\b/i,
  ];

  for (const pattern of confidentialPatterns) {
    assert.doesNotMatch(answers, pattern, `public answer exposes ${pattern}`);
  }
});

test('knowledge includes safe customer-facing controls from the source audit', () => {
  const byId = new Map(knowledge.map((entry) => [entry.id, entry]));
  assert.match(byId.get('manual-temperature-control')?.answer || '', /bedside|companion/i);
  assert.match(byId.get('gentle-vibration-wake')?.answer || '', /vibration/i);
});

test('customer-facing size answers include California King support', () => {
  const byId = new Map(knowledge.map((entry) => [entry.id, entry]));
  ['product-overview', 'setup-steps', 'mattress-compatibility', 'sizes'].forEach((id) => {
    assert.match(byId.get(id)?.answer || '', /California King/i, `${id} should name California King support`);
  });
});

test('chatbot refuses requests for confidential product implementation details', () => {
  assert.match(server, /Treat implementation details as confidential/i);
  assert.match(server, /not public/i);
});

test('server does not contain a hardcoded Feishu application secret', () => {
  assert.match(server, /const FEISHU_APP_SECRET = process\.env\.FEISHU_APP_SECRET;/);
  assert.doesNotMatch(server, /FEISHU_APP_SECRET\s*=\s*process\.env\.FEISHU_APP_SECRET\s*\|\|/);
});
