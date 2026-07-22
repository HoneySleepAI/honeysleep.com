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

test('every active public page loads one shared chatbot controller', () => {
  for (const [file, html] of Object.entries(htmlByPage)) {
    const matches = html.match(/<script src="\.\/chat-widget\.js" defer><\/script>/g) || [];
    assert.equal(matches.length, 1, `${file} must load chat-widget.js exactly once`);
  }
});

test('support supplies the only embedded chatbot shell', () => {
  assert.match(supportHtml, /data-chat-root data-chat-mode="embedded"/);
  assert.match(supportHtml, /data-chat-transcript/);
  assert.match(supportHtml, /data-chat-form/);
  assert.match(supportHtml, /data-chat-input/);
  assert.doesNotMatch(supportHtml, /\b[\w:-]+\s*=\s*[\u201c\u201d]/);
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
      assert.doesNotMatch(html, new RegExp(attribute), `${file} must not include ${attribute}`);
    }
  }
});

test('shared controller preserves the chat API and accessible panel contract', () => {
  assert.match(widgetScript, /fetch\('\/api\/chat'/);
  assert.match(widgetScript, /JSON\.stringify\(\{ message: text \}\)/);
  assert.match(widgetScript, /aria-expanded/);
  assert.match(widgetScript, /aria-controls/);
  assert.match(widgetScript, /event\.key === 'Escape'/);
  assert.match(widgetScript, /launcher\.focus\(\)/);
  assert.match(widgetScript, /textContent = text/);
  assert.doesNotMatch(widgetScript, /sessionStorage|localStorage/);
});

test('chat styles cover embedded, floating, mobile, and reduced-motion modes', () => {
  assert.match(css, /\.support-chat--embedded/);
  assert.match(css, /\.support-chat-widget/);
  assert.match(css, /\.support-chat-launcher/);
  assert.match(css, /env\(safe-area-inset-bottom/);
  assert.match(css, /@media \(max-width: 640px\)/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});
