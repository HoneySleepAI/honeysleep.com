const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = __dirname;
const activePages = [
  '404.html',
  'about.html',
  'blog-article.html',
  'blogs.html',
  'blogs-health.html',
  'blogs-science.html',
  'index.html',
  'product.html',
  'support.html',
  'support-returns.html',
  'support-shipping.html',
  'support-warranty.html',
];
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const htmlByPage = Object.fromEntries(activePages.map((file) => [file, read(file)]));
const supportHtml = htmlByPage['support.html'];
const widgetScript = fs.existsSync(path.join(root, 'chat-widget.js'))
  ? read('chat-widget.js')
  : '';
const css = read('styles.css');
const scriptTags = (source) => source.match(/<script\b[^>]*>/gi) || [];
const widgetScriptTags = (source) => scriptTags(source).filter((tag) =>
  /(?:^|\s)src\s*=\s*(['"])\.\/chat-widget\.js\1/i.test(tag),
);
const tagMarkup = (source) => (source.match(/<[^>]+>/g) || []).join('\n');

function mediaBlock(source, query) {
  const start = source.search(query);
  if (start === -1) return '';

  const openingBrace = source.indexOf('{', start);
  let depth = 0;
  for (let index = openingBrace; index < source.length; index += 1) {
    if (source[index] === '{') depth += 1;
    if (source[index] === '}') depth -= 1;
    if (depth === 0) return source.slice(openingBrace + 1, index);
  }
  return '';
}

function appendMessageBlock(source) {
  const match = source.match(/const\s+appendMessage\s*=\s*[\s\S]*?\};/);
  return match ? match[0] : '';
}

function assertSafeController(source) {
  const appendMessage = appendMessageBlock(source);
  assert.ok(appendMessage, 'chat-widget.js must define const appendMessage = ... };');
  assert.ok(/copy\.textContent\s*=\s*text/.test(appendMessage), 'appendMessage must render text with copy.textContent');
  assert.ok(!/innerHTML/.test(appendMessage), 'appendMessage must not use innerHTML');
  assert.ok(/appendMessage\(\s*text\s*,\s*['"]user['"]\s*\)/.test(source), 'user messages must call appendMessage(text, user)');
  assert.ok(
    /appendMessage\(\s*\(?data\.reply(?:\s*(?:\|\||\?\?)\s*(?:'[^']*'|"[^"]*"|`[^`]*`|[\w$]+))?\)?\s*,\s*['"]assistant['"]\s*\)/.test(source),
    'server replies must call appendMessage(data.reply, assistant)',
  );
  assert.ok(
    !/\binnerHTML\s*(?:\|\||&&|\?\?|\*\*|>>>|<<|>>|[+\-*/%&|^])?=\s*[^;]*(?:\btext\b|data\.reply|\bmessage\b)/s.test(source),
    'chat-widget.js must not assign untrusted chat values through innerHTML',
  );
}

function assertChatStyles(source) {
  assert.ok(
    /\.support-chat-widget\s*\{[^}]*env\(safe-area-inset-bottom[^}]*\}/s.test(source),
    'styles.css must apply safe-area padding in the .support-chat-widget rule',
  );
  const mobile = mediaBlock(source, /@media\s*\(max-width:\s*640px\)/);
  assert.ok(mobile, 'styles.css must define a max-width: 640px media block');
  assert.ok(/\.support-chat-widget\s*\{/.test(mobile), 'mobile chat styles must include .support-chat-widget');
  assert.ok(/(?:\.support-chat--[\w-]+|\.support-chat-launcher)\s*\{/.test(mobile), 'mobile chat styles must include a chat mode or launcher');
  const reducedMotion = mediaBlock(source, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.ok(reducedMotion, 'styles.css must define a reduced-motion media block');
  assert.ok(/(?:^|[,\s>+~])\.support-chat(?:\b|[-_])/.test(reducedMotion), 'reduced-motion styles must target chat controls');
}

test('every active public page loads one shared chatbot controller', () => {
  for (const [file, html] of Object.entries(htmlByPage)) {
    const matches = widgetScriptTags(html);
    assert.ok(matches.length === 1, `${file} must load chat-widget.js exactly once`);
    assert.ok(/(?:^|\s)defer(?:\s|=|>)/i.test(matches[0]), `${file} must defer its chat-widget.js controller`);
  }
});

test('support supplies the only embedded chatbot shell', () => {
  assert.ok(/data-chat-root data-chat-mode="embedded"/.test(supportHtml), 'support.html must define the embedded chat root');
  assert.ok(/data-chat-transcript/.test(supportHtml), 'support.html must define a chat transcript');
  assert.ok(/data-chat-form/.test(supportHtml), 'support.html must define a chat form');
  assert.ok(/data-chat-input/.test(supportHtml), 'support.html must define a chat input');
  assert.ok(!/[\u201c\u201d]/.test(tagMarkup(supportHtml)), 'support.html must use straight quotes in HTML tags');
  const embeddedShellAttributes = [
    'data-chat-root',
    'data-chat-transcript',
    'data-chat-form',
    'data-chat-input',
    'data-chat-mode="embedded"',
  ];
  for (const [file, html] of Object.entries(htmlByPage)) {
    if (file === 'support.html') continue;
    for (const attribute of embeddedShellAttributes) {
      assert.ok(!new RegExp(attribute).test(html), `${file} must not include ${attribute}`);
    }
  }
});

test('shared controller preserves the chat API and accessible panel contract', () => {
  assert.ok(/fetch\('\/api\/chat'/.test(widgetScript), 'chat-widget.js must call /api/chat');
  assert.ok(/JSON\.stringify\(\{ message: text \}\)/.test(widgetScript), 'chat-widget.js must send the user message as JSON');
  assert.ok(/aria-expanded/.test(widgetScript), 'chat-widget.js must manage aria-expanded');
  assert.ok(/aria-controls/.test(widgetScript), 'chat-widget.js must manage aria-controls');
  assert.ok(/event\.key === 'Escape'/.test(widgetScript), 'chat-widget.js must handle Escape');
  assert.ok(/launcher\.focus\(\)/.test(widgetScript), 'chat-widget.js must restore launcher focus');
  assertSafeController(widgetScript);
  assert.doesNotMatch(widgetScript, /sessionStorage|localStorage/);
});

test('chat styles cover embedded, floating, mobile, and reduced-motion modes', () => {
  assert.ok(/\.support-chat--embedded/.test(css), 'styles.css must define embedded chat styles');
  assert.ok(/\.support-chat-widget/.test(css), 'styles.css must define floating chat styles');
  assert.ok(/\.support-chat-launcher/.test(css), 'styles.css must define the chat launcher');
  assertChatStyles(css);
});

test('widget contract helpers reject malformed rollout variants', () => {
  const duplicateScripts = '<script src="./chat-widget.js" defer></script><script defer src=\'./chat-widget.js\'></script>';
  assert.equal(widgetScriptTags(duplicateScripts).length, 2, 'alternate attribute order must count as a duplicate controller');
  assert.equal(widgetScriptTags('<script data-src="./chat-widget.js"></script>').length, 0, 'data-src must not count as the controller source');
  assert.match(tagMarkup('<div class="support-chat\u201d>'), /[\u201c\u201d]/, 'smart closing delimiters must be detected in tags');
  assert.doesNotMatch(tagMarkup('<p>Readers may use \u201csmart punctuation\u201d here.</p>'), /[\u201c\u201d]/, 'visible prose may use smart punctuation');

  const unsafeAppend = "const appendMessage = (text, role) => { copy.textContent = text; copy.innerHTML = text; }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant');";
  assert.throws(() => assertSafeController(unsafeAppend), /appendMessage must not use innerHTML/);
  const unsafeReply = "const appendMessage = (text, role) => { copy.textContent = text; }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant'); transcript.innerHTML = data.reply;";
  assert.throws(() => assertSafeController(unsafeReply), /must not assign untrusted chat values through innerHTML/);
  const safeFallback = 'const appendMessage = (text, role) => { copy.textContent = text; }; appendMessage(text, \'user\'); appendMessage(data.reply || "Sorry, please try again.", \'assistant\');';
  assert.doesNotThrow(() => assertSafeController(safeFallback), 'quoted reply fallbacks containing commas must remain valid');

  const unrelatedSafeArea = '.other { padding-bottom: env(safe-area-inset-bottom); } @media (max-width: 640px) { .support-chat-widget {} .support-chat-launcher {} } @media (prefers-reduced-motion: reduce) { .support-chat {} }';
  assert.throws(() => assertChatStyles(unrelatedSafeArea), /safe-area padding/);
  const unrelatedMobile = '.support-chat-widget { padding-bottom: env(safe-area-inset-bottom); } @media (max-width: 640px) { .other {} } @media (prefers-reduced-motion: reduce) { .support-chat {} }';
  assert.throws(() => assertChatStyles(unrelatedMobile), /mobile chat styles must include/);
  const unrelatedReducedMotion = '.support-chat-widget { padding-bottom: env(safe-area-inset-bottom); } @media (max-width: 640px) { .support-chat-widget {} .support-chat-launcher {} } @media (prefers-reduced-motion: reduce) { .other {} }';
  assert.throws(() => assertChatStyles(unrelatedReducedMotion), /reduced-motion styles must target chat controls/);
  const scopedCss = '.support-chat-widget { padding-bottom: env(safe-area-inset-bottom); } @media (max-width: 640px) { .support-chat-widget {} .support-chat--floating {} } @media (prefers-reduced-motion: reduce) { .support-chat *, .support-chat-launcher__label {} }';
  assert.doesNotThrow(() => assertChatStyles(scopedCss), 'planned scoped selector lists must remain valid');
});
