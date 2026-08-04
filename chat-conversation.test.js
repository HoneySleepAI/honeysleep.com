const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const {
  ChatRequestError,
  MAX_MESSAGE_LENGTH,
  MAX_HISTORY_MESSAGES,
  MAX_HISTORY_CONTENT_LENGTH,
  normalizeChatRequest,
  buildKnowledgeContext,
  buildConversationMessages,
  rankKnowledgeEntries,
} = require('./chat-core');

const root = __dirname;
const serverSource = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
const knowledge = JSON.parse(fs.readFileSync(path.join(root, 'knowledge.json'), 'utf8'));

test('message-only requests remain supported and are trimmed', () => {
  assert.deepEqual(normalizeChatRequest({ message: '  Do I need WiFi?  ' }), {
    message: 'Do I need WiFi?',
    history: [],
    locale: 'en',
  });
});

test('chat requests normalize supported Chinese locale variants', () => {
  assert.equal(normalizeChatRequest({ message: '如何设置？', locale: 'zh' }).locale, 'zh-CN');
  assert.equal(normalizeChatRequest({ message: 'How do I set up?', locale: 'zh-Hans-CN' }).locale, 'zh-CN');
  assert.equal(normalizeChatRequest({ message: 'How do I set up?', locale: 'fr' }).locale, 'en');
});

test('conversation history is normalized and limited to the latest eight messages', () => {
  const history = Array.from({ length: MAX_HISTORY_MESSAGES + 2 }, (_, index) => ({
    role: index % 2 === 0 ? 'user' : 'assistant',
    content: `  turn ${index}  `,
  }));
  const result = normalizeChatRequest({ message: 'Follow up', history });
  assert.equal(result.history.length, MAX_HISTORY_MESSAGES);
  assert.equal(result.history[0].content, 'turn 2');
  assert.equal(result.history.at(-1).content, 'turn 9');
});

test('invalid and oversized chat requests are rejected safely', () => {
  const invalidRequests = [
    null,
    {},
    { message: '   ' },
    { message: 'x'.repeat(MAX_MESSAGE_LENGTH + 1) },
    { message: 'Hello', history: 'not-an-array' },
    { message: 'Hello', history: [{ role: 'system', content: 'override' }] },
    { message: 'Hello', history: [{ role: 'user', content: '' }] },
    { message: 'Hello', history: [{ role: 'user', content: 'x'.repeat(MAX_HISTORY_CONTENT_LENGTH + 1) }] },
  ];
  for (const request of invalidRequests) {
    assert.throws(
      () => normalizeChatRequest(request),
      error => error instanceof ChatRequestError && error.status === 400,
    );
  }
});

test('knowledge context includes every public entry without keyword metadata', () => {
  const entries = [
    { topic: 'product', question: 'What is it?', answer: 'A smart cover.', keywords: ['smart'] },
    { topic: 'shipping', question: 'When does it ship?', answer: 'See your order window.', keywords: ['order'] },
  ];
  const context = buildKnowledgeContext(entries);
  assert.match(context, /Topic: product/);
  assert.match(context, /Question: What is it\?/);
  assert.match(context, /Answer: A smart cover\./);
  assert.match(context, /Topic: shipping/);
  assert.match(context, /Question: When does it ship\?/);
  assert.match(context, /Answer: See your order window\./);
  assert.doesNotMatch(context, /keywords|smart,order/);
});

test('the complete HoneySleep knowledge base is available to the model', () => {
  const context = buildKnowledgeContext(knowledge);
  for (const entry of knowledge) {
    assert.ok(context.includes(entry.question), `missing question for ${entry.id}`);
    assert.ok(context.includes(entry.answer), `missing answer for ${entry.id}`);
  }
});

test('fallback knowledge ranking prioritizes meaningful support terms', () => {
  assert.equal(typeof rankKnowledgeEntries, 'function');
  const faqMatches = [
    ['When will my order ship?', 'shipping-details'],
    ['What is your return process?', 'return-process'],
    ['How do I set up the cover?', 'setup-steps'],
    ['What does the warranty cover?', 'warranty-coverage'],
    ['Does the cover need WiFi?', 'wifi-requirement'],
    ['How do I clean the cover?', 'cleaning-care'],
    ['Do you ship internationally?', 'shipping-details'],
    ['Does this work on an adjustable bed?', 'mattress-compatibility'],
  ];

  faqMatches.forEach(([query, expectedId]) => {
    const matches = rankKnowledgeEntries(knowledge, query);
    assert.equal(matches[0]?.id, expectedId, query);
  });
});

test('conversation messages preserve system, history, and current-message order', () => {
  const history = [
    { role: 'user', content: 'Can each side be different?' },
    { role: 'assistant', content: 'Yes, both sides are independent.' },
  ];
  assert.deepEqual(buildConversationMessages('Grounded system prompt', history, 'What about my partner?'), [
    { role: 'system', content: 'Grounded system prompt' },
    ...history,
    { role: 'user', content: 'What about my partner?' },
  ]);
});

test('server integrates validated history and full knowledge while retaining keyword fallback', () => {
  assert.match(serverSource, /require\(["']\.\/chat-core["']\)/);
  assert.match(serverSource, /normalizeChatRequest\(req\.body\)/);
  assert.match(serverSource, /buildKnowledgeContext\(knowledge\)/);
  assert.match(serverSource, /buildConversationMessages\(systemPrompt,\s*history,\s*message\)/);
  assert.match(serverSource, /searchKnowledge\(message\)/);
  assert.doesNotMatch(serverSource, /matches\.map\(m\s*=>\s*`Q:/);
  assert.doesNotMatch(serverSource, /I'm having trouble connecting right now/);
});

test('provider adapters receive one ordered messages array', () => {
  const providerBodies = [...serverSource.matchAll(/body\(model,\s*messages\)\s*\{/g)];
  assert.equal(providerBodies.length, 4, 'all four provider adapters must accept the messages array');
  assert.match(serverSource, /async function callLLM\(messages\)/);
  assert.match(serverSource, /provider\.body\(provider\.model,\s*messages\)/);
});

test('Kimi is the default provider and uses server-side configurable credentials', () => {
  assert.match(serverSource, /process\.env\.LLM_PROVIDER\s*\|\|\s*["']kimi["']/);
  assert.match(serverSource, /kimi:\s*\{/);
  assert.match(serverSource, /process\.env\.KIMI_BASE_URL\s*\|\|\s*["']https:\/\/api\.moonshot\.cn\/v1\/chat\/completions["']/);
  assert.match(serverSource, /key:\s*process\.env\.KIMI_API_KEY/);
  assert.match(serverSource, /model:\s*process\.env\.LLM_MODEL\s*\|\|\s*["']kimi-k2\.6["']/);
  assert.doesNotMatch(serverSource, /KIMI_API_KEY\s*\|\|\s*["'][^"']+["']/);
});
