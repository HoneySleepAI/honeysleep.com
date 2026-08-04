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
  'support-setup.html',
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

function htmlTags(source) {
  const tags = [];
  let start = -1;
  let quote = '';

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (start === -1) {
      if (character === '<') start = index;
      continue;
    }
    if (quote) {
      if (character === quote) quote = '';
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
    } else if (character === '>') {
      tags.push(source.slice(start, index + 1));
      start = -1;
    }
  }
  if (start !== -1) tags.push(source.slice(start));
  return tags;
}

function scriptSrc(tag) {
  const match = tag.match(/(?:^|[\t\n\f\r ])src[\t\n\f\r ]*=[\t\n\f\r ]*(?:"([^"]*)"|'([^']*)'|([^\t\n\f\r "'=<>`]+))(?=[\t\n\f\r ]|\/?>)/i);
  if (!match) return '';
  return (match[1] ?? match[2] ?? match[3]).trim();
}

const scriptTags = (source) => htmlTags(source).filter((tag) => /^<script\b/i.test(tag) && tag.endsWith('>'));
const widgetScriptTags = (source) => scriptTags(source).filter((tag) => scriptSrc(tag) === './chat-widget.js');
const tagMarkup = (source) => htmlTags(source).join('\n');

function findCssOpeningBrace(source, start) {
  let quote = '';
  let inComment = false;
  for (let index = start; index < source.length; index += 1) {
    const character = source[index];
    const next = source[index + 1];
    if (inComment) {
      if (character === '*' && next === '/') {
        inComment = false;
        index += 1;
      }
    } else if (quote) {
      if (character === '\\') index += 1;
      else if (character === quote) quote = '';
    } else if (character === '/' && next === '*') {
      inComment = true;
      index += 1;
    } else if (character === '"' || character === "'") {
      quote = character;
    } else if (character === '{') {
      return index;
    }
  }
  return -1;
}

function findCssClosingBrace(source, openingBrace) {
  let depth = 0;
  let quote = '';
  let inComment = false;
  for (let index = openingBrace; index < source.length; index += 1) {
    const character = source[index];
    const next = source[index + 1];
    if (inComment) {
      if (character === '*' && next === '/') {
        inComment = false;
        index += 1;
      }
    } else if (quote) {
      if (character === '\\') index += 1;
      else if (character === quote) quote = '';
    } else if (character === '/' && next === '*') {
      inComment = true;
      index += 1;
    } else if (character === '"' || character === "'") {
      quote = character;
    } else if (character === '{') {
      depth += 1;
    } else if (character === '}') {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  return -1;
}

function cssBlocks(source, query) {
  const blocks = [];
  let cursor = 0;
  while (cursor < source.length) {
    const relativeStart = source.slice(cursor).search(query);
    if (relativeStart === -1) break;
    const start = cursor + relativeStart;
    const openingBrace = findCssOpeningBrace(source, start);
    if (openingBrace === -1) break;
    const closingBrace = findCssClosingBrace(source, openingBrace);
    if (closingBrace === -1) break;
    blocks.push(source.slice(openingBrace + 1, closingBrace));
    cursor = closingBrace + 1;
  }
  return blocks;
}

function cssRules(source) {
  const rules = [];
  let cursor = 0;
  while (cursor < source.length) {
    const openingBrace = findCssOpeningBrace(source, cursor);
    if (openingBrace === -1) break;
    const closingBrace = findCssClosingBrace(source, openingBrace);
    if (closingBrace === -1) break;
    rules.push({ selector: source.slice(cursor, openingBrace).trim(), body: source.slice(openingBrace + 1, closingBrace) });
    cursor = closingBrace + 1;
  }
  return rules;
}

function appendMessageBlock(source) {
  const match = source.match(/const\s+appendMessage\s*=\s*[\s\S]*?\};/);
  return match ? match[0] : '';
}

function javascriptRhs(source, start) {
  let quote = '';
  for (let index = start; index < source.length; index += 1) {
    const character = source[index];
    if (quote) {
      if (character === '\\') index += 1;
      else if (character === quote) quote = '';
    } else if (character === '"' || character === "'" || character === '`') {
      quote = character;
    } else if (character === ';') {
      return source.slice(start, index).trim();
    }
  }
  return source.slice(start).trim();
}

function innerHtmlAssignments(source) {
  const assignmentPattern = /(?:\.\s*innerHTML\b|\[\s*(['"])innerHTML\1\s*\])\s*((?:\|\||&&|\?\?|\*\*|>>>|<<|>>|[+\-*/%&|^])?=)(?!=)\s*/g;
  return [...source.matchAll(assignmentPattern)].map((match) => ({
    operator: match[2],
    rhs: javascriptRhs(source, match.index + match[0].length),
  }));
}

function isTrustedHtmlLiteral({ operator, rhs }) {
  if (operator !== '=') return false;
  if (/^'(?:\\[\s\S]|[^'\\])*'$/.test(rhs) || /^"(?:\\[\s\S]|[^"\\])*"$/.test(rhs)) return true;
  if (!rhs.startsWith('`') || !rhs.endsWith('`')) return false;

  for (let index = 1; index < rhs.length - 1; index += 1) {
    if (rhs[index] === '\\') {
      index += 1;
    } else if (rhs[index] === '`') {
      return false;
    } else if (rhs[index] === '$' && rhs[index + 1] === '{') {
      const closingBrace = rhs.indexOf('}', index + 2);
      if (closingBrace === -1 || !/^\s*actionMarkup\(\s*\)\s*$/.test(rhs.slice(index + 2, closingBrace))) return false;
      index = closingBrace;
    }
  }
  return true;
}

function hasForbiddenGlobalHtmlSink(source) {
  return /(?:\.\s*outerHTML\b|\[\s*['"]outerHTML['"]\s*\])/.test(source)
    || /(?:\.\s*insertAdjacentHTML\b|\[\s*['"]insertAdjacentHTML['"]\s*\])\s*\(/.test(source)
    || /document\s*(?:\.\s*write\b|\[\s*['"]write['"]\s*\])\s*\(/.test(source);
}

function hasMobileChatStyles(block) {
  const rules = cssRules(block);
  const widgetRules = rules.filter((rule) => /\.support-chat-widget(?![\w-])/.test(rule.selector));
  const modeRules = rules.filter((rule) => /(?:\.support-chat--[\w-]+|\.support-chat-launcher)(?![\w-])/.test(rule.selector));
  const placement = /\b(?:right|bottom|width|max-height)\s*:\s*[^;{}]+/;
  return widgetRules.some((rule) => placement.test(rule.body))
    && modeRules.some((rule) => placement.test(rule.body));
}

function hasReducedMotionChatStyles(block) {
  const chatRules = cssRules(block).filter((rule) => /(?:^|[,\s>+~])\.support-chat(?:\b|[-_])/.test(rule.selector));
  return chatRules.some((rule) => /\b(?:animation\s*:\s*none|transition\s*:\s*none|scroll-behavior\s*:\s*auto)\b/.test(rule.body));
}

function assertSafeController(source) {
  const appendMessage = appendMessageBlock(source);
  assert.ok(appendMessage, 'chat-widget.js must define const appendMessage = ... };');
  assert.ok(
    /\btextContent\s*=\s*text\b/.test(appendMessage) || /document\.createTextNode\(\s*text\s*\)/.test(appendMessage),
    'appendMessage must render text through textContent or createTextNode',
  );
  assert.ok(
    !/(?:\.\s*innerHTML\b|\[\s*['"]innerHTML['"]\s*\])/.test(appendMessage) && !hasForbiddenGlobalHtmlSink(appendMessage),
    'appendMessage must not use HTML sinks',
  );
  assert.ok(/appendMessage\(\s*text\s*,\s*['"]user['"]\s*\)/.test(source), 'user messages must call appendMessage(text, user)');
  assert.ok(
    /appendMessage\(\s*\(?data\.reply(?:\s*(?:\|\||\?\?)\s*(?:'[^']*'|"[^"]*"|`[^`]*`|[\w$]+))?\)?\s*,\s*['"]assistant['"]\s*\)/.test(source),
    'server replies must call appendMessage(data.reply, assistant)',
  );
  assert.ok(!hasForbiddenGlobalHtmlSink(source), 'chat-widget.js must not use forbidden global HTML sinks');
  assert.ok(innerHtmlAssignments(source).every(isTrustedHtmlLiteral), 'chat-widget.js must not use an untrusted HTML assignment');
}

function assertChatStyles(source) {
  const rootRules = cssRules(source);
  const widgetRules = rootRules.filter((rule) => /\.support-chat-widget(?![\w-])/.test(rule.selector));
  assert.ok(
    widgetRules.some((rule) => /\bbottom\s*:\s*[^;{}]*env\(\s*safe-area-inset-bottom\b/.test(rule.body)),
    'styles.css must apply safe-area bottom placement in .support-chat-widget',
  );
  const mobileBlocks = cssBlocks(source, /@media\s*\(max-width:\s*640px\)/);
  assert.ok(mobileBlocks.length > 0, 'styles.css must define a max-width: 640px media block');
  assert.ok(
    mobileBlocks.some(hasMobileChatStyles),
    'mobile chat styles must include widget and mode placement or sizing declarations in one 640px block',
  );
  const reducedMotionBlocks = cssBlocks(source, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.ok(reducedMotionBlocks.length > 0, 'styles.css must define a reduced-motion media block');
  assert.ok(
    reducedMotionBlocks.some(hasReducedMotionChatStyles),
    'reduced-motion styles must target chat controls with reduced-motion behavior in one block',
  );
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
  assert.ok(/const\s+history\s*=\s*\[\]/.test(widgetScript), 'each chat instance must keep in-memory conversation history');
  assert.ok(
    /JSON\.stringify\(\{\s*message:\s*text,\s*history:\s*history\.slice\(-8\),\s*locale:\s*document\.documentElement\.lang,?\s*\}\)/.test(widgetScript),
    'chat-widget.js must send bounded conversation history and the active document locale',
  );
  assert.ok(
    /history\.push\(\s*\{\s*role:\s*['"]user['"],\s*content:\s*text\s*\},\s*\{\s*role:\s*['"]assistant['"],\s*content:\s*assistantReply\s*\},?\s*\)/.test(widgetScript),
    'successful user and assistant turns must be added to conversation history',
  );
  assert.ok(/history\.splice\(0,\s*history\.length\s*-\s*8\)/.test(widgetScript), 'conversation history must be trimmed to eight messages');
  assert.ok(/aria-expanded/.test(widgetScript), 'chat-widget.js must manage aria-expanded');
  assert.ok(/aria-controls/.test(widgetScript), 'chat-widget.js must manage aria-controls');
  assert.ok(/event\.key === 'Escape'/.test(widgetScript), 'chat-widget.js must handle Escape');
  assert.ok(/launcher\.focus\(\)/.test(widgetScript), 'chat-widget.js must restore launcher focus');
  assertSafeController(widgetScript);
  assert.ok(!/sessionStorage|localStorage/.test(widgetScript), 'chat-widget.js must not persist chat history in browser storage');
});

test('pending state is announced once while only its visual dots are hidden', () => {
  assert.equal(
    (widgetScript.match(/HoneySleep is responding/g) || []).length,
    1,
    'chat-widget.js must include one pending-state announcement',
  );
  assert.ok(
    !/row\.setAttribute\(\s*['"]aria-hidden['"]\s*,\s*['"]true['"]\s*\)/.test(widgetScript),
    'the typing container must remain exposed to the transcript live region',
  );
  assert.ok(
    /dots\.setAttribute\(\s*['"]aria-hidden['"]\s*,\s*['"]true['"]\s*\)/.test(widgetScript),
    'only the decorative typing dots must be hidden from assistive technology',
  );
});

test('chat styles cover embedded, floating, mobile, and reduced-motion modes', () => {
  assert.ok(/\.support-chat--embedded/.test(css), 'styles.css must define embedded chat styles');
  assert.ok(/\.support-chat-widget/.test(css), 'styles.css must define floating chat styles');
  assert.ok(/\.support-chat-launcher/.test(css), 'styles.css must define the chat launcher');
  const composerLabelRules = cssRules(css).filter((rule) => /\.support-chat__composer\s+\.sr-only/.test(rule.selector));
  assert.ok(
    composerLabelRules.some((rule) => /\bposition\s*:\s*absolute\b/.test(rule.body)
      && /\bwidth\s*:\s*1px\b/.test(rule.body)
      && /\bheight\s*:\s*1px\b/.test(rule.body)
      && /\boverflow\s*:\s*hidden\b/.test(rule.body)),
    'chat composer labels must be visually hidden without leaving the accessibility tree',
  );
  assertChatStyles(css);
});

test('chat styles use defined project font tokens', () => {
  assert.ok(!/var\(--font-body\)/.test(css), 'styles.css must not use the undefined --font-body token');
  const chatRules = cssRules(css).filter((rule) => /(?:^|[,\s>+~])\.support-chat(?:\b|[-_])/.test(rule.selector));
  assert.ok(chatRules.some((rule) => /var\(--font-display\)/.test(rule.body)), 'chat controls must use --font-display');
});

test('widget contract helpers reject malformed rollout variants', () => {
  const duplicateScripts = '<script src="./chat-widget.js" defer></script><script defer src=\'./chat-widget.js\'></script>';
  assert.equal(widgetScriptTags(duplicateScripts).length, 2, 'alternate attribute order must count as a duplicate controller');
  const unquotedDuplicate = '<script src="./chat-widget.js" defer></script><script defer src=./chat-widget.js></script>';
  assert.equal(widgetScriptTags(unquotedDuplicate).length, 2, 'unquoted src values must count as duplicate controllers');
  assert.equal(widgetScriptTags('<script data-src="./chat-widget.js"></script>').length, 0, 'data-src must not count as the controller source');
  assert.equal(widgetScriptTags('<script src=./chat-widget.js-extra></script><script src=./chat-widget.js?v=1></script>').length, 0, 'controller src prefixes and suffixes must not match');
  assert.match(tagMarkup('<div class="support-chat\u201d>'), /[\u201c\u201d]/, 'smart closing delimiters must be detected in tags');
  assert.match(tagMarkup('<div title="x > y" class=\u201dbad\u201d>'), /[\u201c\u201d]/, 'quoted greater-than signs must not truncate tag scanning');
  assert.doesNotMatch(tagMarkup('<p>Readers may use \u201csmart punctuation\u201d here.</p>'), /[\u201c\u201d]/, 'visible prose may use smart punctuation');

  const unsafeAppend = "const appendMessage = (text, role) => { copy.textContent = text; copy.innerHTML = text; }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant');";
  assert.throws(() => assertSafeController(unsafeAppend), /appendMessage must not use HTML sinks/);
  const unsafeInsert = "const appendMessage = (text, role) => { copy.textContent = text; copy.insertAdjacentHTML('beforeend', text); }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant');";
  assert.throws(() => assertSafeController(unsafeInsert), /appendMessage must not use HTML sinks/);
  const unsafeOuter = "const appendMessage = (text, role) => { copy.textContent = text; copy['outerHTML'] = text; }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant');";
  assert.throws(() => assertSafeController(unsafeOuter), /appendMessage must not use HTML sinks/);
  const unsafeWrite = "const appendMessage = (text, role) => { copy.textContent = text; document.write(text); }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant');";
  assert.throws(() => assertSafeController(unsafeWrite), /appendMessage must not use HTML sinks/);
  const unsafeReply = "const appendMessage = (text, role) => { copy.textContent = text; }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant'); transcript.innerHTML = data.reply;";
  assert.throws(() => assertSafeController(unsafeReply), /untrusted HTML assignment/);
  const unsafeBracketReply = "const appendMessage = (text, role) => { copy.textContent = text; }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant'); transcript['innerHTML'] = data.reply;";
  assert.throws(() => assertSafeController(unsafeBracketReply), /untrusted HTML assignment/);
  const unsafeAliasedReply = "const appendMessage = (text, role) => { copy.textContent = text; }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant'); const reply = data.reply; transcript.innerHTML = reply;";
  assert.throws(() => assertSafeController(unsafeAliasedReply), /untrusted HTML assignment/);
  const unsafeReplyTemplate = "const appendMessage = (text, role) => { copy.textContent = text; }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant'); transcript.innerHTML = `<p>${data.reply}</p>`;";
  assert.throws(() => assertSafeController(unsafeReplyTemplate), /untrusted HTML assignment/);
  const unsafeReplyConcatenation = "const appendMessage = (text, role) => { copy.textContent = text; }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant'); transcript.innerHTML = '<p>' + data.reply + '</p>';";
  assert.throws(() => assertSafeController(unsafeReplyConcatenation), /untrusted HTML assignment/);
  const unsafeGlobalInsert = "const appendMessage = (text, role) => { copy.textContent = text; }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant'); transcript.insertAdjacentHTML('beforeend', data.reply);";
  assert.throws(() => assertSafeController(unsafeGlobalInsert), /global HTML sinks/);
  const unsafeBracketInsert = "const appendMessage = (text, role) => { copy.textContent = text; }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant'); transcript['insertAdjacentHTML']('beforeend', data.reply);";
  assert.throws(() => assertSafeController(unsafeBracketInsert), /global HTML sinks/);
  const unsafeGlobalOuter = "const appendMessage = (text, role) => { copy.textContent = text; }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant'); transcript.outerHTML = '<div></div>';";
  assert.throws(() => assertSafeController(unsafeGlobalOuter), /global HTML sinks/);
  const unsafeGlobalWrite = "const appendMessage = (text, role) => { copy.textContent = text; }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant'); document.write('<div></div>');";
  assert.throws(() => assertSafeController(unsafeGlobalWrite), /global HTML sinks/);
  const unsafeOtherInterpolation = "const appendMessage = (text, role) => { copy.textContent = text; }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant'); host.innerHTML = `<p>${otherMarkup()}</p>`;";
  assert.throws(() => assertSafeController(unsafeOtherInterpolation), /untrusted HTML assignment/);
  const unsafeStaticConcatenation = "const appendMessage = (text, role) => { copy.textContent = text; }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant'); row.innerHTML = '<span>' + '</span>';";
  assert.throws(() => assertSafeController(unsafeStaticConcatenation), /untrusted HTML assignment/);
  const safeTextNode = "const appendMessage = (text, role) => { copy.appendChild(document.createTextNode(text)); }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant');";
  assert.doesNotThrow(() => assertSafeController(safeTextNode), 'createTextNode must remain a valid safe text path');
  const safeFallback = 'const appendMessage = (text, role) => { copy.textContent = text; }; appendMessage(text, \'user\'); appendMessage(data.reply || "Sorry, please try again.", \'assistant\');';
  assert.doesNotThrow(() => assertSafeController(safeFallback), 'quoted reply fallbacks containing commas must remain valid');
  const safeStaticMarkup = "const appendMessage = (text, role) => { copy.textContent = text; }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant'); host.innerHTML = `<div>${actionMarkup()}</div>`;";
  assert.doesNotThrow(() => assertSafeController(safeStaticMarkup), 'trusted static template markup must remain valid');
  const safeTypingMarkup = "const appendMessage = (text, role) => { copy.textContent = text; }; appendMessage(text, 'user'); appendMessage(data.reply, 'assistant'); row.innerHTML = '<span></span><span></span><span></span>';";
  assert.doesNotThrow(() => assertSafeController(safeTypingMarkup), 'plain static typing markup must remain valid');

  const unrelatedSafeArea = '.other { padding-bottom: env(safe-area-inset-bottom); } @media (max-width: 640px) { .support-chat-widget {} .support-chat-launcher {} } @media (prefers-reduced-motion: reduce) { .support-chat {} }';
  assert.throws(() => assertChatStyles(unrelatedSafeArea), /safe-area bottom placement/);
  const unrelatedMobile = '.support-chat-widget { bottom: env(safe-area-inset-bottom); } @media (max-width: 640px) { .other { right: 0; } } @media (prefers-reduced-motion: reduce) { .support-chat { transition: none; } }';
  assert.throws(() => assertChatStyles(unrelatedMobile), /mobile chat styles must include/);
  const unrelatedReducedMotion = '.support-chat-widget { bottom: env(safe-area-inset-bottom); } @media (max-width: 640px) { .support-chat-widget { right: 0; } .support-chat--floating { width: 100%; } } @media (prefers-reduced-motion: reduce) { .other { transition: none; } }';
  assert.throws(() => assertChatStyles(unrelatedReducedMotion), /reduced-motion styles must target chat controls/);
  const emptyScopedRules = '.support-chat-widget { bottom: env(safe-area-inset-bottom); } @media (max-width: 640px) { .support-chat-widget {} .support-chat--floating {} } @media (prefers-reduced-motion: reduce) { .support-chat {} }';
  assert.throws(() => assertChatStyles(emptyScopedRules), /placement or sizing|reduced-motion behavior/);
  const scopedCss = '.support-chat-widget { bottom: calc(16px + env(safe-area-inset-bottom)); } @media (max-width: 640px) { .support-chat-widget { right: 16px; } .support-chat--floating { width: calc(100vw - 32px); } } @media (prefers-reduced-motion: reduce) { .support-chat *, .support-chat-launcher__label { transition: none; } }';
  assert.doesNotThrow(() => assertChatStyles(scopedCss), 'planned scoped selector lists must remain valid');
  const laterScopedMedia = '.support-chat-widget { bottom: env(safe-area-inset-bottom); } @media (max-width: 640px) { .other { width: 100%; } } @media (prefers-reduced-motion: reduce) { .other { transition: none; } } @media (max-width: 640px) { .support-chat-widget { right: 16px; } .support-chat--floating { width: 100%; } } @media (prefers-reduced-motion: reduce) { .support-chat { animation: none; } }';
  assert.doesNotThrow(() => assertChatStyles(laterScopedMedia), 'later chatbot media blocks must satisfy scoped contracts');
  const onlyUnrelatedMedia = '.support-chat-widget { bottom: env(safe-area-inset-bottom); } @media (max-width: 640px) { .other { width: 100%; } } @media (max-width: 640px) { .support-chat-widget {} .support-chat--floating {} } @media (prefers-reduced-motion: reduce) { .other { transition: none; } } @media (prefers-reduced-motion: reduce) { .support-chat {} }';
  assert.throws(() => assertChatStyles(onlyUnrelatedMedia), /placement or sizing|reduced-motion behavior/);
});
