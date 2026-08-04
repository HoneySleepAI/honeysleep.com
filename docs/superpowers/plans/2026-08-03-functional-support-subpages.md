# Functional Support Subpages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the promotional support policy pages with four concise, knowledge-aligned guides that share a dark HoneySleep article template and persistent support navigation.

**Architecture:** Keep the static HTML architecture and existing global header/footer. Each guide server-renders its own factual article while sharing `support-guide-*` CSS classes; native `<details>` provides the mobile guide menu without a runtime dependency. `support-page.js` routes search results to the newly separated Setup & care guide, and tests validate common structure, route integrity, and policy facts against `knowledge.json`.

**Tech Stack:** Static HTML5, vanilla CSS, vanilla JavaScript, Node.js built-in test runner, existing localization runtime

---

## File structure

- Create `support-setup.html`: setup, compatibility, cleaning, and storage guide.
- Rewrite `support-shipping.html`: shipping-only guide using the shared template.
- Rewrite `support-returns.html`: concise return process using the shared template.
- Rewrite `support-warranty.html`: concise warranty guide with preserved privacy and HSA/FSA anchors.
- Modify `styles.css`: reusable desktop sidebar, article, fact row, steps, lists, and mobile disclosure styles.
- Modify `support.html`: add Setup & care and Shipping as distinct direct routes and expose `#concierge`.
- Modify `support-page.js`: route setup/care/compatibility/technical topics to `support-setup.html`.
- Modify `localization.js`: translate new shared labels and guide content.
- Modify `support.test.js`: validate route structure, concise content, dark visual tokens, and responsive behavior.
- Modify `localization.test.js`: include `support-setup.html` in localization coverage.
- Modify `chat-widget.test.js` and `navigation.test.js`: include the new public guide in shared-page coverage.

### Task 1: Add failing support-guide contract tests

**Files:**
- Modify: `support.test.js`
- Modify: `localization.test.js`
- Modify: `chat-widget.test.js`
- Modify: `navigation.test.js`

- [ ] **Step 1: Add the guide file loader and shared-template assertions**

Add a `guideFiles` list for `support-setup.html`, `support-shipping.html`, `support-returns.html`, and `support-warranty.html`. For each file assert:

```js
assert.match(page, /class="support-guide-shell"/);
assert.match(page, /class="support-guide-nav"/);
assert.match(page, /class="support-guide-article"/);
assert.match(page, /class="support-guide-mobile-nav"/);
assert.match(page, /href="\.\/support-setup\.html"/);
assert.match(page, /href="\.\/support-shipping\.html"/);
assert.match(page, /href="\.\/support-returns\.html"/);
assert.match(page, /href="\.\/support-warranty\.html"/);
assert.doesNotMatch(page, /support-subpage-hero|trust-strip|timeline-cards|faq__item/);
```

- [ ] **Step 2: Add route and content assertions**

Assert the support hub and topic map point setup and care to `support-setup.html`, while shipping remains on `support-shipping.html`. Parse `knowledge.json` and assert each key value appears in its guide: `5 minutes`, `4 to 6 weeks`, `30 nights`, `5 business days`, `2 years`, and `48 hours`. Assert warranty retains `id="privacy"` and `id="hsa-fsa"`.

- [ ] **Step 3: Add the new guide to global page matrices**

Add `'support-setup.html'` beside the other support pages in `localization.test.js`, `chat-widget.test.js`, and `navigation.test.js` so global localization, chat-widget, and ribbon-navigation contracts cover it.

- [ ] **Step 4: Run the focused tests and verify failure**

Run:

```powershell
node --test support.test.js localization.test.js navigation.test.js chat-widget.test.js
```

Expected: FAIL because `support-setup.html` and the `support-guide-*` structure do not exist yet.

### Task 2: Implement the four shared guide documents

**Files:**
- Create: `support-setup.html`
- Modify: `support-shipping.html`
- Modify: `support-returns.html`
- Modify: `support-warranty.html`

- [ ] **Step 1: Build the shared semantic shell in all four pages**

Use this structure after the existing ribbon header and before the existing footer:

```html
<main class="support-guide" id="guide-content">
  <div class="support-guide-shell">
    <aside class="support-guide-sidebar">
      <nav class="support-guide-nav" aria-label="Support guides">...</nav>
      <nav class="support-guide-toc" aria-label="On this page">...</nav>
      <div class="support-guide-help">...</div>
    </aside>
    <details class="support-guide-mobile-nav">...</details>
    <article class="support-guide-article">...</article>
  </div>
</main>
```

Each page marks exactly one guide link with `aria-current="page"`. Each page includes Support home, Setup & care, Shipping, Returns, and Warranty. Support escalation links to `./support.html#concierge` and a topic-specific `mailto:` URL.

- [ ] **Step 2: Create `support-setup.html` from knowledge-base facts**

Render three numbered setup steps, a fact row for 5 minutes/no tools/no app, compatibility, cleaning, and storage. Use anchors `#setup`, `#compatibility`, `#cleaning`, and `#storage`. Do not add FAQs or product marketing.

- [ ] **Step 3: Reduce `support-shipping.html` to shipping tasks**

Render free US shipping, the typical 4-6 week private-preview window, tracking sent at dispatch, and current US-only availability. Add an order-status `mailto:` action asking for the order number and a link to `#waitlistFooter` for international updates.

- [ ] **Step 4: Reduce `support-returns.html` to return tasks**

Render a primary email action, three facts, three return steps, eligibility, exclusions, and partial-return guidance. Preserve the complete-system requirement and carrier-scan refund trigger without repeating those facts in an FAQ or separate timeline.

- [ ] **Step 5: Reduce `support-warranty.html` and preserve policy anchors**

Render a primary claim email action, claim steps, covered components, exclusions, and short `#privacy` and `#hsa-fsa` sections. Use the knowledge-base language and avoid unsupported component details such as specific fan assemblies or automatic settings transfer.

- [ ] **Step 6: Run the support contract tests**

Run:

```powershell
node --test support.test.js
```

Expected: content and structure tests pass; visual-style tests may still fail until Task 3.

### Task 3: Add the dark HoneySleep shared template styles

**Files:**
- Modify: `styles.css`

- [ ] **Step 1: Add the desktop guide layout**

Add styles for `.support-guide`, `.support-guide-shell`, `.support-guide-sidebar`, `.support-guide-nav`, `.support-guide-toc`, `.support-guide-help`, and `.support-guide-article`. Use `var(--bg)`, `var(--surface)`, `var(--text)`, existing muted white borders, and `var(--cyan)`. Set the sidebar to sticky, constrain article copy to about 65 characters, and use 4-6 px radii.

- [ ] **Step 2: Add functional content styles**

Add `.support-guide-facts`, `.support-guide-steps`, `.support-guide-step`, `.support-guide-list`, `.support-guide-action`, and `.support-guide-related`. Use dividers and unframed sections instead of decorative cards, gradients, shadows, or images.

- [ ] **Step 3: Add responsive and focus behavior**

At `max-width: 800px`, hide the desktop sidebar, show `.support-guide-mobile-nav`, collapse fact rows to one column, keep controls at least 44 px high, and prevent horizontal overflow. Add `:focus-visible` outlines using `var(--cyan)` and a reduced-motion rule for any smooth scrolling.

- [ ] **Step 4: Run focused tests**

Run:

```powershell
node --test support.test.js
```

Expected: PASS.

### Task 4: Update support-hub routing and localization

**Files:**
- Modify: `support.html`
- Modify: `support-page.js`
- Modify: `localization.js`

- [ ] **Step 1: Separate Setup & care from Shipping on the support hub**

Add `id="concierge"` to the concierge section. Change direct routes to five items: Setup & care, Shipping, Returns & refunds, Warranty & policies, and Contact a person. Give each guide a focused `data-support-search` keyword set and renumber the visible route markers.

- [ ] **Step 2: Update search topic destinations**

Change `TOPIC_ROUTES` to:

```js
setup: ['./support-setup.html', 'Open setup guide'],
care: ['./support-setup.html#cleaning', 'Open care guide'],
compatibility: ['./support-setup.html#compatibility', 'Open setup guide'],
technical: ['./support-setup.html', 'Open setup guide'],
shipping: ['./support-shipping.html', 'Open shipping guide'],
```

Keep returns, warranty, privacy, and billing routes unchanged.

- [ ] **Step 3: Add translations for new visible strings**

Extend the existing English-to-Chinese dictionaries for shared navigation labels, titles, summaries, actions, steps, facts, and guide sections. Preserve the current runtime and language selector behavior; do not introduce a second localization system.

- [ ] **Step 4: Run support and localization tests**

Run:

```powershell
node --test support.test.js localization.test.js navigation.test.js chat-widget.test.js
```

Expected: PASS.

### Task 5: Browser verification and regression check

**Files:**
- Test: `support.test.js`
- Test: `localization.test.js`
- Test: `navigation.test.js`
- Test: `chat-widget.test.js`

- [ ] **Step 1: Start or reuse the local server**

Run `npm start` and use an available port. Verify all four guide URLs return HTTP 200.

- [ ] **Step 2: Verify desktop behavior**

At 1280x720, check that the sidebar is visible and sticky, active guide and current-page anchors work, article text is readable, and no promotional hero or decorative cards remain.

- [ ] **Step 3: Verify mobile behavior**

At 390x844 and 320x720, check that the sidebar is replaced by `Browse support`, all five guide links work, the page has no horizontal overflow, and the mail/support actions remain visible and usable.

- [ ] **Step 4: Verify localization and keyboard access**

Switch to Chinese and confirm shared navigation and article content translate. Tab through the ribbon, mobile disclosure, guide links, article anchors, and support actions; verify visible focus styling.

- [ ] **Step 5: Run the complete relevant suite and diff checks**

Run:

```powershell
node --test support.test.js localization.test.js navigation.test.js chat-widget.test.js chat-conversation.test.js knowledge.test.js
git diff --check -- support.html support-setup.html support-shipping.html support-returns.html support-warranty.html support-page.js localization.js styles.css support.test.js localization.test.js navigation.test.js chat-widget.test.js
```

Expected: all focused tests pass and `git diff --check` reports no whitespace errors.

