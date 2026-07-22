# Sitewide Chatbot UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build one HoneySleep chatbot controller with an embedded Option A concierge on Support and a compact Option C launcher on every other active public page.

**Architecture:** A new dependency-free `chat-widget.js` owns markup, state, focus, and `/api/chat` requests. `support.html` supplies the embedded semantic shell, while the same module injects a floating shell everywhere else; shared mode modifiers in `styles.css` provide the two approved presentations without changing the server API.

**Tech Stack:** Static HTML, shared CSS, browser JavaScript, Express `/api/chat`, Node built-in test runner, Playwright browser verification.

---

## File structure

- Create `chat-widget.js`: shared widget construction, interaction state, messages, requests, and accessibility behavior.
- Create `chat-widget.test.js`: sitewide inclusion and client contract tests using `node:test`.
- Modify `support.html`: replace malformed smart-quote markup with the embedded Option A shell, remove duplicated inline chat logic, and load the shared controller.
- Modify `styles.css`: replace the current concierge block with shared base styles plus embedded and floating modifiers.
- Modify `package.json`: include the new widget tests in `npm test`.
- Modify active public pages to load `chat-widget.js`: `404.html`, `about.html`, `blog-article.html`, `blogs.html`, `blogs-health.html`, `blogs-science.html`, `index.html`, `product.html`, `support.html`, `support-returns.html`, `support-shipping.html`, and `support-warranty.html`.
- Do not modify `index_backup_2026-07-14.html`, `index_v4_backup.html`, `backups/**`, or `output/**`.

### Task 1: Lock the sitewide widget contract with failing tests

**Files:**
- Create: `chat-widget.test.js`
- Modify: `support.test.js:29-34`
- Modify: `package.json:6-8`

- [ ] **Step 1: Replace the stale search-results assertion**

The current user-authored chatbot intentionally replaced the old search result UI, so replace the obsolete `search exposes an inline result region...` test in `support.test.js` with the still-valid route metadata contract:

```js
test('support routes retain topic metadata for guided help', () => {
  assert.match(html, /data-support-search=/);
  assert.match(html, /track order shipping delivery timeline/);
  assert.match(html, /warranty claim coverage defect replacement/);
});
```

- [ ] **Step 2: Write the failing sitewide contract tests**

Create `chat-widget.test.js` with the active page inventory and explicit contracts:

```js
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
  assert.doesNotMatch(supportHtml, /[\u201c\u201d]/);
  for (const [file, html] of Object.entries(htmlByPage)) {
    if (file === 'support.html') continue;
    assert.doesNotMatch(html, /data-chat-mode="embedded"/);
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
```

- [ ] **Step 3: Update the project test command**

Change the `package.json` script to:

```json
"scripts": {
  "start": "node server.js",
  "test": "node --test support.test.js chat-widget.test.js"
}
```

- [ ] **Step 4: Run the tests and confirm the new contract fails**

Run:

```powershell
npm test
```

Expected: the corrected Support suite passes, while the new suite fails because `chat-widget.js`, shared script tags, embedded data attributes, and new mode styles do not exist yet.

- [ ] **Step 5: Commit the failing contract**

```powershell
git add package.json support.test.js chat-widget.test.js
git commit -m "test: define sitewide chatbot UI contract"
```

### Task 2: Build the shared chatbot controller

**Files:**
- Create: `chat-widget.js`
- Test: `chat-widget.test.js`

- [ ] **Step 1: Add the shared widget constants and DOM construction helpers**

Create `chat-widget.js` as an IIFE. Keep all selectors under `data-chat-*` attributes and use static markup only for trusted widget chrome:

```js
(() => {
  const QUICK_ACTIONS = [
    ['Set up my cover', 'How do I set up the cover?'],
    ['Track an order', 'When will my order ship?'],
    ['Return policy', 'What is the return policy?'],
    ['Warranty coverage', 'What does the warranty cover?'],
  ];
  const FALLBACK = "Something went wrong connecting to support. Please email support@honeysleep.com and we'll get back to you within 24 hours.";

  const actionMarkup = () => QUICK_ACTIONS.map(([label, query], index) => `
    <button class="support-chat__quick-action" type="button" data-chat-query="${query}">
      <span><small>0${index + 1}</small>${label}</span><span aria-hidden="true">&rarr;</span>
    </button>
  `).join('');

  const createFloatingWidget = () => {
    const host = document.createElement('div');
    host.className = 'support-chat-widget';
    host.innerHTML = `
      <section class="support-chat support-chat--floating" id="honeySleepChatPanel" data-chat-root data-chat-mode="floating" hidden aria-label="HoneySleep concierge">
        <header class="support-chat__header">
          <div><span class="support-chat__status-dot" aria-hidden="true"></span><strong>HoneySleep concierge</strong><small>Online</small></div>
          <button class="support-chat__panel-close" type="button" data-chat-close aria-label="Close HoneySleep concierge">X</button>
        </header>
        <div class="support-chat__transcript" data-chat-transcript aria-live="polite">
          <div class="support-chat__welcome" data-chat-welcome>
            <p>What can we help you solve tonight?</p>
            <div class="support-chat__quick-actions">${actionMarkup()}</div>
          </div>
        </div>
        <form class="support-chat__composer" data-chat-form>
          <label class="sr-only" for="honeySleepChatInput">Ask a question about HoneySleep</label>
          <input id="honeySleepChatInput" data-chat-input autocomplete="off" placeholder="Ask about HoneySleep" />
          <button type="submit" data-chat-send aria-label="Send message">&rarr;</button>
        </form>
      </section>
      <span class="support-chat-launcher__label" aria-hidden="true">Ask HoneySleep</span>
      <button class="support-chat-launcher" type="button" aria-expanded="false" aria-controls="honeySleepChatPanel" aria-label="Open HoneySleep concierge">?</button>
    `;
    document.body.appendChild(host);
    return host;
  };
```

- [ ] **Step 2: Implement safe message, typing, and request behavior**

Continue inside the IIFE with text-only message insertion and the unchanged API payload:

```js
  const bindChat = (root) => {
    const transcript = root.querySelector('[data-chat-transcript]');
    const form = root.querySelector('[data-chat-form]');
    const input = root.querySelector('[data-chat-input]');
    const send = root.querySelector('[data-chat-send]');
    let waiting = false;

    const dismissWelcome = () => root.querySelector('[data-chat-welcome]')?.remove();
    const appendMessage = (text, role) => {
      dismissWelcome();
      const row = document.createElement('div');
      row.className = `support-chat__message support-chat__message--${role}`;
      const copy = document.createElement('p');
      copy.textContent = text;
      row.appendChild(copy);
      transcript.appendChild(row);
      transcript.scrollTop = transcript.scrollHeight;
    };
    const showTyping = () => {
      dismissWelcome();
      const row = document.createElement('div');
      row.className = 'support-chat__typing';
      row.dataset.chatTyping = '';
      row.setAttribute('aria-hidden', 'true');
      row.innerHTML = '<span></span><span></span><span></span>';
      transcript.appendChild(row);
      transcript.scrollTop = transcript.scrollHeight;
    };
    const hideTyping = () => root.querySelector('[data-chat-typing]')?.remove();

    const sendMessage = async (message) => {
      const text = (message || input.value).trim();
      if (!text || waiting) return;
      input.value = '';
      appendMessage(text, 'user');
      showTyping();
      waiting = true;
      send.disabled = true;
      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text }),
        });
        if (!response.ok) throw new Error(`Chat request failed: ${response.status}`);
        const data = await response.json();
        hideTyping();
        appendMessage(data.reply || "Sorry, I couldn't process that. Please try again.", 'assistant');
      } catch (_) {
        hideTyping();
        appendMessage(FALLBACK, 'assistant');
      } finally {
        waiting = false;
        send.disabled = false;
        input.focus();
      }
    };

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      void sendMessage();
    });
    root.addEventListener('click', (event) => {
      const action = event.target.closest('[data-chat-query]');
      if (action) void sendMessage(action.dataset.chatQuery);
    });
    return { input };
  };
```

- [ ] **Step 3: Implement floating open, close, outside-click, and focus behavior**

Finish the IIFE with a single embedded/floating bootstrap path:

```js
  const embeddedRoot = document.querySelector('[data-chat-root][data-chat-mode="embedded"]');
  if (embeddedRoot) {
    bindChat(embeddedRoot);
    return;
  }

  const host = createFloatingWidget();
  const root = host.querySelector('[data-chat-root]');
  const launcher = host.querySelector('.support-chat-launcher');
  const closeButton = host.querySelector('[data-chat-close]');
  const { input } = bindChat(root);

  const setOpen = (open) => {
    root.hidden = !open;
    launcher.setAttribute('aria-expanded', String(open));
    launcher.setAttribute('aria-label', open ? 'Close HoneySleep concierge' : 'Open HoneySleep concierge');
    launcher.textContent = open ? 'X' : '?';
    host.classList.toggle('is-open', open);
    if (open) input.focus();
    else launcher.focus();
  };

  launcher.addEventListener('click', () => setOpen(root.hidden));
  closeButton.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !root.hidden) setOpen(false);
  });
  document.addEventListener('pointerdown', (event) => {
    if (!root.hidden && !host.contains(event.target)) setOpen(false);
  });
})();
```

- [ ] **Step 4: Run the focused tests**

```powershell
node --test chat-widget.test.js
```

Expected: API and accessibility source contracts pass; page-inclusion and CSS-mode tests still fail until Tasks 3 and 4.

- [ ] **Step 5: Commit the controller**

```powershell
git add chat-widget.js
git commit -m "feat: add shared HoneySleep chat controller"
```

### Task 3: Integrate embedded and floating modes across active pages

**Files:**
- Modify: `support.html:47-88`
- Modify: `support.html:355-454`
- Modify before `</body>`: `404.html`, `about.html`, `blog-article.html`, `blogs.html`, `blogs-health.html`, `blogs-science.html`, `index.html`, `product.html`, `support.html`, `support-returns.html`, `support-shipping.html`, `support-warranty.html`
- Test: `support.test.js`, `chat-widget.test.js`

- [ ] **Step 1: Replace the malformed Support chat markup with the embedded Option A shell**

Use ASCII quotes and this semantic structure inside `.support-hero__search`:

```html
<div class="support-chat support-chat--embedded" data-chat-root data-chat-mode="embedded" aria-label="HoneySleep concierge">
  <header class="support-chat__header">
    <div>
      <span class="support-chat__status-dot" aria-hidden="true"></span>
      <strong>HoneySleep concierge</strong>
      <small>Online</small>
    </div>
    <span class="support-chat__index" aria-hidden="true">01</span>
  </header>
  <div class="support-chat__transcript" data-chat-transcript aria-live="polite">
    <div class="support-chat__welcome" data-chat-welcome>
      <p>What can we help you solve tonight?</p>
      <div class="support-chat__quick-actions">
        <button class="support-chat__quick-action" type="button" data-chat-query="How do I set up the cover?"><span><small>01</small>Set up my cover</span><span aria-hidden="true">&rarr;</span></button>
        <button class="support-chat__quick-action" type="button" data-chat-query="When will my order ship?"><span><small>02</small>Track an order</span><span aria-hidden="true">&rarr;</span></button>
        <button class="support-chat__quick-action" type="button" data-chat-query="What is the return policy?"><span><small>03</small>Return policy</span><span aria-hidden="true">&rarr;</span></button>
        <button class="support-chat__quick-action" type="button" data-chat-query="What does the warranty cover?"><span><small>04</small>Warranty coverage</span><span aria-hidden="true">&rarr;</span></button>
      </div>
    </div>
  </div>
  <form class="support-chat__composer" data-chat-form>
    <label class="sr-only" for="supportChatInput">Ask a question about HoneySleep</label>
    <input id="supportChatInput" data-chat-input autocomplete="off" placeholder="Ask a question about HoneySleep" />
    <button type="submit" data-chat-send aria-label="Send message">&rarr;</button>
  </form>
</div>
```

- [ ] **Step 2: Remove the old inline AI chat controller**

Delete the `/* AI Chat */` block from `support.html`, from its chat element lookups through the quick-action listener. Preserve the existing navigation, FAQ, search, and waitlist controllers around it.

- [ ] **Step 3: Load the shared controller once on every active public page**

Add this line immediately before each page's closing `</body>`, after existing page-specific scripts:

```html
<script src="./chat-widget.js" defer></script>
```

Do not add the script to either root backup HTML file or anything under `backups/`.

- [ ] **Step 4: Update Support structural coverage**

Add to `support.test.js`:

```js
test('support uses the embedded shared concierge without duplicate inline chat', () => {
  assert.match(html, /data-chat-root data-chat-mode="embedded"/);
  assert.match(html, /src="\.\/chat-widget\.js" defer/);
  assert.doesNotMatch(html, /fetch\('\/api\/chat'/);
  assert.doesNotMatch(html, /[\u201c\u201d]/);
});
```

- [ ] **Step 5: Run the structural suites**

```powershell
npm test
```

Expected: page inclusion, embedded shell, smart-quote, API contract, and existing Support tests pass. CSS-mode assertions remain until Task 4.

- [ ] **Step 6: Commit page integration**

```powershell
git add 404.html about.html blog-article.html blogs.html blogs-health.html blogs-science.html index.html product.html support.html support-returns.html support-shipping.html support-warranty.html support.test.js
git commit -m "feat: integrate chatbot across public pages"
```

### Task 4: Implement the approved two-mode visual system

**Files:**
- Modify: `styles.css:2128-2412`
- Test: `chat-widget.test.js`

- [ ] **Step 1: Replace the current chatbot CSS with shared structure and embedded mode styles**

Remove the current avatar, chip, bubble, and glass-composer rules. Add shared tokens and the Option A embedded structure:

```css
.support-chat {
  --chat-bg: #0b0f0c;
  --chat-panel: #111612;
  --chat-text: #f1f3ef;
  --chat-muted: rgba(241, 243, 239, 0.58);
  --chat-line: rgba(255, 255, 255, 0.12);
  color: var(--chat-text);
  background: var(--chat-bg);
  border: 1px solid var(--chat-line);
}

.support-chat__header {
  min-height: 52px;
  padding: 0 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--chat-line);
}

.support-chat__header > div { display: flex; align-items: center; gap: 8px; }
.support-chat__header strong { font-size: 0.8rem; font-weight: 600; }
.support-chat__header small,
.support-chat__index { color: var(--chat-muted); font: 500 0.62rem/1 var(--font-mono); text-transform: uppercase; }
.support-chat__status-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--support-accent, #6acfd0); }
.support-chat__transcript { max-height: 300px; overflow-y: auto; scroll-behavior: smooth; }
.support-chat__welcome { padding: 18px; }
.support-chat__welcome > p { margin: 0 0 14px; font-size: 0.92rem; }
.support-chat__quick-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border-top: 1px solid var(--chat-line); border-left: 1px solid var(--chat-line); }
.support-chat__quick-action { min-width: 0; min-height: 48px; padding: 10px 12px; display: flex; align-items: center; justify-content: space-between; gap: 10px; border: 0; border-right: 1px solid var(--chat-line); border-bottom: 1px solid var(--chat-line); background: rgba(255, 255, 255, 0.025); color: var(--chat-muted); text-align: left; cursor: pointer; transition: background 200ms ease, color 200ms ease; }
.support-chat__quick-action:hover { background: rgba(106, 207, 208, 0.08); color: var(--chat-text); }
.support-chat__quick-action small { margin-right: 8px; color: var(--support-accent, #6acfd0); font: 500 0.58rem/1 var(--font-mono); }
.support-chat__message { padding: 12px 18px; border-bottom: 1px solid var(--chat-line); }
.support-chat__message p { margin: 0; font-size: 0.86rem; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere; }
.support-chat__message--user { margin-left: 18%; border-left: 2px solid var(--support-accent, #6acfd0); background: rgba(106, 207, 208, 0.08); }
.support-chat__message--assistant { margin-right: 10%; color: rgba(241, 243, 239, 0.82); }
.support-chat__composer { min-height: 58px; padding: 7px 7px 7px 18px; display: flex; align-items: center; gap: 10px; border-top: 1px solid var(--chat-line); }
.support-chat__composer input { min-width: 0; flex: 1; border: 0; outline: 0; background: transparent; color: var(--chat-text); font: 400 0.88rem/1.4 var(--font-body); }
.support-chat__composer input::placeholder { color: rgba(241, 243, 239, 0.38); }
.support-chat__composer button,
.support-chat__panel-close { width: 42px; height: 42px; display: grid; place-items: center; border: 0; border-radius: 3px; cursor: pointer; }
.support-chat__composer button { background: var(--support-accent, #6acfd0); color: #07100d; font-size: 1rem; }
.support-chat__composer button:disabled { opacity: 0.45; cursor: wait; }
.support-chat__typing { min-height: 44px; padding: 0 18px; display: flex; align-items: center; gap: 5px; }
.support-chat__typing span { width: 5px; height: 5px; border-radius: 50%; background: var(--support-accent, #6acfd0); animation: chatTyping 1s ease-in-out infinite; }
.support-chat__typing span:nth-child(2) { animation-delay: 120ms; }
.support-chat__typing span:nth-child(3) { animation-delay: 240ms; }
.support-chat--embedded { width: min(560px, 100%); margin-top: 34px; background: rgba(8, 11, 9, 0.94); box-shadow: 0 20px 60px rgba(0, 0, 0, 0.32); }
```

- [ ] **Step 2: Add the floating Option C launcher and panel rules**

```css
.support-chat-widget { position: fixed; right: 24px; bottom: calc(24px + env(safe-area-inset-bottom, 0px)); z-index: 40; display: grid; justify-items: end; gap: 10px; }
.support-chat--floating { width: min(380px, calc(100vw - 32px)); max-height: min(610px, calc(100vh - 120px)); box-shadow: 0 24px 72px rgba(0, 0, 0, 0.52); transform-origin: bottom right; animation: chatPanelIn 200ms ease-out; }
.support-chat--floating[hidden] { display: none; }
.support-chat--floating .support-chat__transcript { min-height: 260px; max-height: min(390px, calc(100vh - 270px)); }
.support-chat__panel-close { width: 32px; height: 32px; background: transparent; color: var(--chat-muted); }
.support-chat__panel-close:hover { background: rgba(255, 255, 255, 0.06); color: var(--chat-text); }
.support-chat-launcher { position: relative; width: 52px; height: 52px; display: grid; place-items: center; border: 0; border-radius: 50%; background: var(--support-accent, #6acfd0); color: #07100d; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35); font: 650 1rem/1 var(--font-display); cursor: pointer; transition: transform 200ms ease, box-shadow 200ms ease; }
.support-chat-launcher:hover { transform: translateY(-2px); box-shadow: 0 16px 38px rgba(0, 0, 0, 0.42); }
.support-chat-launcher:active { transform: scale(0.96); }
.support-chat-launcher__label { position: absolute; right: 62px; bottom: 14px; padding: 7px 9px; border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 3px; background: #0b0f0c; color: rgba(241, 243, 239, 0.76); font-size: 0.7rem; white-space: nowrap; opacity: 0; transform: translateX(6px); pointer-events: none; transition: opacity 180ms ease, transform 180ms ease; }
.support-chat-widget:not(.is-open):hover .support-chat-launcher__label,
.support-chat-widget:not(.is-open):focus-within .support-chat-launcher__label { opacity: 1; transform: translateX(0); }
.support-chat-widget.is-open .support-chat-launcher__label { display: none; }
```

- [ ] **Step 3: Add stable animation, mobile, and reduced-motion rules**

```css
@keyframes chatPanelIn { from { opacity: 0; transform: translateY(8px) scale(0.985); } to { opacity: 1; transform: none; } }
@keyframes chatTyping { 0%, 100% { opacity: 0.35; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-2px); } }

@media (max-width: 640px) {
  .support-chat-widget { right: 16px; bottom: calc(16px + env(safe-area-inset-bottom, 0px)); }
  .support-chat--floating { width: calc(100vw - 32px); max-height: calc(100dvh - 104px); }
  .support-chat--floating .support-chat__transcript { max-height: calc(100dvh - 260px); }
  .support-chat__quick-actions { grid-template-columns: 1fr; }
  .support-chat--embedded { margin-top: 26px; }
  .support-chat__message--user { margin-left: 10%; }
  .support-chat__message--assistant { margin-right: 0; }
  .support-chat-launcher__label { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  .support-chat *,
  .support-chat-launcher,
  .support-chat-launcher__label { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
}
```

- [ ] **Step 4: Run the complete widget and Support suites**

```powershell
npm test
```

Expected: all tests pass.

- [ ] **Step 5: Commit the visual system**

```powershell
git add styles.css
git commit -m "feat: style embedded and floating chat modes"
```

### Task 5: Verify interaction, responsive layout, and regressions

**Files:**
- Verify: `support.html`, `index.html`, `product.html`, `blog-article.html`, `support-warranty.html`
- Verify: `chat-widget.js`, `styles.css`

- [ ] **Step 1: Start the local application**

```powershell
npm start
```

Expected: `HoneySleep running on port 3000`. If port 3000 is already occupied by this project, reuse the existing server rather than starting another process.

- [ ] **Step 2: Verify Support desktop and mobile layouts with Playwright**

At `http://localhost:3000/support.html`, verify at `1440x1000` and `390x844`:

- exactly one `[data-chat-mode="embedded"]` is visible;
- `.support-chat-widget` does not exist;
- quick actions are two columns on desktop and one column on mobile;
- the panel remains inside the hero and no text or controls overflow;
- submitting a quick action shows a user row and a typing state.

- [ ] **Step 3: Verify floating desktop behavior on representative pages**

At `index.html`, `product.html`, `blog-article.html`, and `support-warranty.html` at `1440x1000`:

- the 52px circular launcher is bottom-right and does not overlap a page CTA or footer control;
- hover reveals `Ask HoneySleep` without opening the panel;
- click opens the panel and focuses the input;
- Escape closes the panel and returns focus to the launcher;
- clicking outside closes the panel;
- no page contains more than one `.support-chat-widget`.

- [ ] **Step 4: Verify request success, waiting protection, and failure fallback**

Use Playwright request interception for `**/api/chat`:

```js
await page.route('**/api/chat', async (route) => {
  await route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ reply: 'Your cover ships within the published delivery window.' }),
  });
});
```

Confirm one click produces one request, the send button is disabled while waiting, and the reply renders as text. Repeat with a `500` response and confirm the direct `support@honeysleep.com` fallback appears and the composer re-enables.

- [ ] **Step 5: Verify mobile floating placement**

At `390x844` on `index.html`, `product.html`, and `blog-article.html`, confirm the launcher and open panel remain within the viewport, the hover label is absent, the launcher stays above the safe-area inset, and all controls are tappable without covering the standardized footer or key CTAs.

- [ ] **Step 6: Run all existing project tests and inspect the final diff**

```powershell
node --test
git diff --check
git status --short
```

Expected: all repository tests pass, `git diff --check` reports no whitespace errors, and only intentional implementation files remain modified.

- [ ] **Step 7: Commit any verification-only corrections**

If browser verification required a correction, stage only the files changed for that correction and use:

```powershell
git commit -m "fix: polish sitewide chatbot behavior"
```

If verification required no correction, do not create an empty commit.
