# Product Page Product Evaluator Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the cinematic product story with a detailed product evaluator that reuses the existing explorer, proves category-level differentiation, documents every intended function, and submits a qualified private-preview waitlist.

**Architecture:** Keep the static HTML/CSS/vanilla JavaScript stack. Move the existing `data-product-explorer` component to the first product section without changing its interaction model, replace GSAP runways with normal-flow evaluator sections and anchor-based scroll tracking, and isolate shared waitlist validation in a pure CommonJS module used by `server.js` and unit tests.

**Tech Stack:** Semantic HTML, responsive CSS, vanilla JavaScript, Express 4, Feishu Bitable API, shared string-based localization, Node.js built-in test runner.

---

## File map

- `product.html`: Reorder the page around the preserved explorer; add local navigation, category comparison, seven feature groups, hub image slots, decision support, and the two-step waitlist.
- `product.css`: Remove hero/runway styling and add the evaluator, comparison, feature index, hub, decision, form, mobile CTA, and reduced-motion contracts.
- `product.js`: Preserve global menu and reveal behavior; remove GSAP; add ribbon measurement, product-local scroll tracking, analytics hooks, and two-step form behavior.
- `product-explorer.js`: Preserve all current feature data and controls; add one bubbling selection event for analytics.
- `waitlist-core.js`: New pure validation and Feishu-field mapping boundary.
- `waitlist.test.js`: New tests for email-only shared waitlists and qualified product submissions.
- `server.js`: Use `waitlist-core.js` in `/api/waitlist` without disturbing current chat-core changes.
- `WAITLIST-SETUP.md`: Replace the obsolete Google Sheets notes with the exact Feishu fields required by the current server.
- `localization.js`: Add Chinese mappings for all new static and dynamic product strings.
- `localization.test.js`: Lock the new product-evaluator terminology and form states.
- `product.test.js`: Replace cinematic assertions with semantic structure, CSS, JavaScript, asset, and fallback contracts.
- `package.json`, `package-lock.json`: Remove GSAP after the last runtime import is deleted.
- `docs/superpowers/specs/2026-08-03-product-page-product-evaluator-redesign-design.md`: Approved requirements; read-only during implementation.

The worktree already contains user-owned changes. Read each target diff before editing, preserve current explorer copy and hotspot positions, stage only task files, and never revert unrelated changes.

### Task 1: Add qualified waitlist validation without breaking other pages

**Files:**
- Create: `waitlist-core.js`
- Create: `waitlist.test.js`
- Modify: `server.js:1-130`
- Modify: `WAITLIST-SETUP.md`

- [ ] **Step 1: Write failing tests for shared and product-specific submissions**

Create `waitlist.test.js`:

```js
const test = require('node:test');
const assert = require('node:assert/strict');

const {
  WaitlistRequestError,
  normalizeWaitlistRequest,
  buildWaitlistFields,
} = require('./waitlist-core');

test('email-only waitlists remain valid outside the product page', () => {
  assert.deepEqual(
    normalizeWaitlistRequest({ email: ' Person@Example.com ', source: 'Blogs' }),
    { email: 'person@example.com', source: 'Blogs' },
  );
});

test('product waitlists require all qualification fields', () => {
  assert.throws(
    () => normalizeWaitlistRequest({ email: 'person@example.com', source: 'Product' }),
    (error) => error instanceof WaitlistRequestError && error.field === 'mattressSize',
  );
});

test('product waitlists normalize approved enum values', () => {
  assert.deepEqual(
    normalizeWaitlistRequest({
      email: 'Person@Example.com',
      source: 'Product',
      mattressSize: 'king',
      sleepProblem: 'partner-temperature',
      purchaseTiming: 'within-3-months',
    }),
    {
      email: 'person@example.com',
      source: 'Product',
      mattressSize: 'king',
      sleepProblem: 'partner-temperature',
      purchaseTiming: 'within-3-months',
    },
  );
});

test('product waitlists reject unsupported enum values', () => {
  for (const [field, value] of [
    ['mattressSize', 'twin'],
    ['sleepProblem', 'unknown-problem'],
    ['purchaseTiming', 'tomorrow'],
  ]) {
    assert.throws(
      () => normalizeWaitlistRequest({
        email: 'person@example.com',
        source: 'Product',
        mattressSize: field === 'mattressSize' ? value : 'queen',
        sleepProblem: field === 'sleepProblem' ? value : 'temperature',
        purchaseTiming: field === 'purchaseTiming' ? value : 'researching',
      }),
      (error) => error instanceof WaitlistRequestError && error.field === field,
    );
  }
});

test('Feishu fields include qualification data only when supplied', () => {
  assert.deepEqual(
    buildWaitlistFields(
      normalizeWaitlistRequest({ email: 'person@example.com', source: 'Blogs' }),
      '2026-08-03 12:00:00',
    ),
    { Email: 'person@example.com', Timestamp: '2026-08-03 12:00:00', Source: 'Blogs' },
  );

  assert.deepEqual(
    buildWaitlistFields(
      normalizeWaitlistRequest({
        email: 'person@example.com',
        source: 'Product',
        mattressSize: 'california-king',
        sleepProblem: 'temperature',
        purchaseTiming: '3-6-months',
      }),
      '2026-08-03 12:00:00',
    ),
    {
      Email: 'person@example.com',
      Timestamp: '2026-08-03 12:00:00',
      Source: 'Product',
      'Mattress Size': 'california-king',
      'Sleep Problem': 'temperature',
      'Purchase Timing': '3-6-months',
    },
  );
});
```

- [ ] **Step 2: Run the focused test and confirm the missing-module failure**

Run:

```powershell
node --test waitlist.test.js
```

Expected: FAIL with `Cannot find module './waitlist-core'`.

- [ ] **Step 3: Implement the pure waitlist boundary**

Create `waitlist-core.js`:

```js
class WaitlistRequestError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'WaitlistRequestError';
    this.field = field;
  }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PRODUCT_VALUES = Object.freeze({
  mattressSize: new Set(['queen', 'king', 'california-king', 'not-sure']),
  sleepProblem: new Set(['temperature', 'partner-temperature', 'sleep-tracking', 'bedroom-devices', 'other']),
  purchaseTiming: new Set(['within-3-months', '3-6-months', '6-12-months', 'researching']),
});

const cleanString = (value) => typeof value === 'string' ? value.trim() : '';

function normalizeWaitlistRequest(payload = {}) {
  const email = cleanString(payload.email).toLowerCase();
  if (!EMAIL_PATTERN.test(email)) {
    throw new WaitlistRequestError('Invalid email', 'email');
  }

  const source = cleanString(payload.source) || 'Unknown';
  const normalized = { email, source };
  if (source !== 'Product') return normalized;

  for (const [field, allowed] of Object.entries(PRODUCT_VALUES)) {
    const value = cleanString(payload[field]);
    if (!allowed.has(value)) {
      throw new WaitlistRequestError(`Invalid ${field}`, field);
    }
    normalized[field] = value;
  }

  return normalized;
}

function buildWaitlistFields(request, timestamp) {
  const fields = {
    Email: request.email,
    Timestamp: timestamp,
    Source: request.source,
  };

  if (request.source === 'Product') {
    fields['Mattress Size'] = request.mattressSize;
    fields['Sleep Problem'] = request.sleepProblem;
    fields['Purchase Timing'] = request.purchaseTiming;
  }

  return fields;
}

module.exports = {
  WaitlistRequestError,
  normalizeWaitlistRequest,
  buildWaitlistFields,
};
```

- [ ] **Step 4: Run the module tests and confirm they pass**

Run:

```powershell
node --test waitlist.test.js
```

Expected: 5 tests pass and 0 fail.

- [ ] **Step 5: Wire the module into the existing Express route**

Add beside the existing `chat-core` import without changing current chat imports:

```js
const {
  WaitlistRequestError,
  normalizeWaitlistRequest,
  buildWaitlistFields,
} = require('./waitlist-core');
```

Replace only the body of `app.post('/api/waitlist', ...)` with:

```js
app.post('/api/waitlist', async (req, res) => {
  let request;
  try {
    request = normalizeWaitlistRequest(req.body);
  } catch (error) {
    if (error instanceof WaitlistRequestError) {
      return res.status(400).json({ ok: false, error: error.message, field: error.field });
    }
    throw error;
  }

  const token = await getFeishuToken();
  if (!token) return res.status(500).json({ ok: false, error: 'Auth failed' });

  const timestamp = new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' });
  const resp = await fetch(
    `https://open.feishu.cn/open-apis/bitable/v1/apps/${FEISHU_BASE_ID}/tables/${FEISHU_TABLE_ID}/records`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: buildWaitlistFields(request, timestamp) }),
    },
  );

  const data = await resp.json();
  if (data.code !== 0) {
    console.error('Feishu write:', data.msg);
    return res.status(500).json({ ok: false, error: 'Write failed' });
  }

  console.log(`Waitlist: ${request.email} (${request.source})`);
  return res.json({ ok: true });
});
```

- [ ] **Step 6: Replace the obsolete waitlist setup notes**

Rewrite `WAITLIST-SETUP.md` to document the current Feishu Bitable fields exactly:

```markdown
# Feishu Waitlist Setup

The server writes to the Bitable configured by `FEISHU_BASE_ID` and `FEISHU_TABLE_ID` in `server.js`.

Required columns:

| Column | Type | Used by |
| --- | --- | --- |
| Email | Text | Every waitlist |
| Timestamp | Text | Every waitlist |
| Source | Text | Every waitlist |
| Mattress Size | Text | Product page |
| Sleep Problem | Text | Product page |
| Purchase Timing | Text | Product page |

Set `FEISHU_APP_SECRET` before starting the server. Submit one email-only request and one qualified Product request, then confirm both records in Bitable.
```

- [ ] **Step 7: Run waitlist and shared server-adjacent tests**

Run:

```powershell
node --test waitlist.test.js chat-conversation.test.js chat-widget.test.js
```

Expected: all tests pass with 0 failures.

- [ ] **Step 8: Commit the API boundary**

```powershell
git add -- waitlist-core.js waitlist.test.js server.js WAITLIST-SETUP.md
git diff --cached --check
git commit -m "feat: qualify product waitlist submissions"
```

### Task 2: Move the existing explorer into the product evaluator opening

**Files:**
- Modify: `product.test.js:21-124`
- Modify: `product.html:74-151`

- [ ] **Step 1: Replace hero assertions with the evaluator-order contract**

Add these helpers and tests near the top of `product.test.js`, removing the obsolete GSAP dependency and sensory-hero tests:

```js
const indexOfOrFail = (source, value) => {
  const index = source.indexOf(value);
  assert.notEqual(index, -1, `missing ${value}`);
  return index;
};

test('product evaluator opens with the preserved explorer and no standalone hero', () => {
  assert.doesNotMatch(html, /class="product-hero"/);
  assert.doesNotMatch(html, /src="\.\/images\/prod_hero\.png"/);
  assert.match(html, /id="product-overview"/);
  assert.match(html, /<title>HoneySleep \| One integrated sleep system<\/title>/);
  assert.match(html, /name="description"[^>]*HoneySleep combines dual-side climate, local processing, integrated sound, and bedside control/);
  assert.match(html, /One system instead of four separate sleep products\./);
  assert.match(html, /data-product-explorer/);
  assert.equal((html.match(/data-explorer-hotspot=/g) || []).length, 5);
  assert.match(html, /src="\.\/images\/product-angle-perspective\.png"/);
  assert.ok(indexOfOrFail(html, 'id="product-overview"') < indexOfOrFail(html, 'id="product-comparison"'));
});

test('product-local navigation targets every evaluator stage', () => {
  const navStart = indexOfOrFail(html, 'data-product-local-nav');
  const navEnd = indexOfOrFail(html, '</nav>', navStart);
  const nav = html.slice(navStart, navEnd);
  for (const target of ['product-overview', 'product-comparison', 'product-features', 'product-hub', 'product-specs', 'product-faq', 'product-waitlist']) {
    assert.match(nav, new RegExp(`href="#${target}"`));
  }
});

test('overview gives compatibility and conversion proof around the explorer', () => {
  const overview = html.slice(
    indexOfOrFail(html, 'id="product-overview"'),
    indexOfOrFail(html, 'id="product-comparison"'),
  );
  assert.equal((overview.match(/class="product-evaluator__proof-item"/g) || []).length, 4);
  assert.match(overview, /US Queen, King, and California King/);
  assert.match(overview, /8&ndash;16 inch mattresses/);
  assert.match(overview, /href="#product-waitlist"/);
  assert.match(overview, /href="#product-comparison"/);
});

test('category comparison is qualified and category-level', () => {
  const comparison = html.slice(
    indexOfOrFail(html, 'id="product-comparison"'),
    indexOfOrFail(html, 'id="product-features"'),
  );
  for (const column of ['Typical cooling pad', 'Typical smart mattress', 'Typical sleep tracker', 'HoneySleep']) {
    assert.match(comparison, new RegExp(column));
  }
  for (const capability of ['Dual-side climate', 'Automatic overnight adjustment', 'Local core processing', 'Integrated sleep sound', 'Subscription for core use']) {
    assert.match(comparison, new RegExp(capability));
  }
  assert.match(comparison, /Varies|Some models|Not typical/);
  assert.doesNotMatch(comparison, /Eight Sleep|ChiliSleep|Sleep Number/i);
});
```

Update `indexOfOrFail` to accept a start position:

```js
const indexOfOrFail = (source, value, start = 0) => {
  const index = source.indexOf(value, start);
  assert.notEqual(index, -1, `missing ${value}`);
  return index;
};
```

- [ ] **Step 2: Run only the opening-section tests and verify failure**

Run:

```powershell
node --test --test-name-pattern="product evaluator opens|product-local navigation|overview gives compatibility|category comparison" product.test.js
```

Expected: failures for `product-overview` and `data-product-local-nav`.

- [ ] **Step 3: Add the product-local navigation**

Insert between the global `</header>` and `<main>`:

```html
    <nav class="product-local-nav" data-product-local-nav aria-label="Product sections">
      <div class="product-shell product-local-nav__inner">
        <a href="#product-overview" aria-current="location">Overview</a>
        <a href="#product-comparison">Compare</a>
        <a href="#product-features">Features</a>
        <a href="#product-hub">Hub</a>
        <a href="#product-specs">Specs</a>
        <a href="#product-faq">FAQ</a>
        <a class="product-local-nav__cta" href="#product-waitlist">Join waitlist</a>
      </div>
    </nav>
```

- [ ] **Step 4: Remove the standalone hero and promote the existing explorer section**

Delete the current `.product-hero` section. Update the document head to `<title>HoneySleep | One integrated sleep system</title>` and set the description and Open Graph description to `HoneySleep combines dual-side climate, local processing, integrated sound, and bedside control in the bed you already own.`. Change the current product-system opening and heading to:

```html
      <section class="product-system product-evaluator" id="product-overview" aria-labelledby="product-headline">
        <div class="product-shell">
          <header class="product-evaluator__heading" data-reveal>
            <div>
              <p class="product-kicker">The complete sleep system</p>
              <h1 id="product-headline">One system instead of four separate sleep products.</h1>
            </div>
            <p>HoneySleep combines adaptive dual-side climate, local sleep processing, integrated sound, and bedside control in the bed you already own.</p>
          </header>
```

Move the current `<div class="product-system__stage" data-reveal data-product-explorer>` block and all of its descendants into this section without changing its image, five hotspot buttons, overlay markup, or live status element.

Immediately after that preserved block, add:

```html
          <dl class="product-evaluator__proof" data-reveal>
            <div class="product-evaluator__proof-item"><dt>Two independent zones</dt><dd>Different temperatures, same bed.</dd></div>
            <div class="product-evaluator__proof-item"><dt>Local by default</dt><dd>Core processing without a subscription.</dd></div>
            <div class="product-evaluator__proof-item"><dt>Integrated sound</dt><dd>No earbuds or loose bedside speaker.</dd></div>
            <div class="product-evaluator__proof-item"><dt>Quiet operation target</dt><dd>Designed for 30 dB at 1 metre.</dd></div>
          </dl>
          <div class="product-evaluator__actions" data-reveal>
            <p>Private preview &middot; US Queen, King, and California King &middot; Fits 8&ndash;16 inch mattresses</p>
            <div>
              <a class="product-button product-button--primary" href="#product-waitlist">Check compatibility and join</a>
              <a class="product-text-link" href="#product-comparison">See the comparison <span aria-hidden="true">&darr;</span></a>
            </div>
          </div>
        </div>
      </section>
```

- [ ] **Step 5: Add the category comparison before the existing features section**

Insert:

```html
      <section class="product-category-comparison" id="product-comparison" aria-labelledby="product-comparison-heading">
        <div class="product-shell">
          <header class="product-section-heading product-category-comparison__heading" data-reveal>
            <p class="product-kicker">Category comparison</p>
            <h2 id="product-comparison-heading">One integrated system, fewer compromises.</h2>
            <p>Compare the capabilities typically found across separate sleep products.</p>
          </header>
          <div class="product-category-comparison__table-wrap" data-reveal>
            <table class="product-category-table">
              <caption class="sr-only">HoneySleep compared with typical sleep-product categories</caption>
              <thead><tr><th scope="col">Capability</th><th scope="col">Typical cooling pad</th><th scope="col">Typical smart mattress</th><th scope="col">Typical sleep tracker</th><th scope="col">HoneySleep</th></tr></thead>
              <tbody>
                <tr><th scope="row">Dual-side climate</th><td>Varies</td><td>Some models</td><td>Not included</td><td>Included</td></tr>
                <tr><th scope="row">Automatic overnight adjustment</th><td>Varies</td><td>Varies</td><td>Observes only</td><td>Included</td></tr>
                <tr><th scope="row">Sleep insights</th><td>Not typical</td><td>Varies</td><td>Included</td><td>Included</td></tr>
                <tr><th scope="row">Local core processing</th><td>Not typical</td><td>Varies</td><td>Varies</td><td>On device by default</td></tr>
                <tr><th scope="row">Offline core operation</th><td>Varies</td><td>Varies</td><td>Varies</td><td>Included</td></tr>
                <tr><th scope="row">Integrated sleep sound</th><td>Not typical</td><td>Not typical</td><td>Not included</td><td>Built into cover</td></tr>
                <tr><th scope="row">Bedside controls</th><td>Varies</td><td>Varies</td><td>App-based</td><td>Included</td></tr>
                <tr><th scope="row">Scheduled hygiene cycle</th><td>Not typical</td><td>Not typical</td><td>Not included</td><td>Included</td></tr>
                <tr><th scope="row">Subscription for core use</th><td>Varies</td><td>Varies</td><td>Often required</td><td>No</td></tr>
              </tbody>
            </table>
          </div>
          <p class="product-category-comparison__note">Category configurations vary by product and can change over time.</p>
        </div>
      </section>
```

- [ ] **Step 6: Run focused product tests**

Run:

```powershell
node --test --test-name-pattern="product evaluator opens|product-local navigation|overview gives compatibility|category comparison|interactive system explorer" product.test.js
```

Expected: all selected tests pass.

- [ ] **Step 7: Commit the opening evaluator structure**

```powershell
git add -- product.html product.test.js
git diff --cached --check
git commit -m "feat: open product page with evaluator"
```

### Task 3: Replace cinematic runways with detailed feature and hub evaluation

**Files:**
- Modify: `product.test.js:42-641`
- Modify: `product.html:141-351`

- [ ] **Step 1: Replace cinematic tests with normal-flow feature contracts**

Remove tests that mention cinematic chapters, runways, GSAP, ScrollTrigger, full-screen poster stages, scene timing, or cinematic lifecycle. Add:

```js
test('seven feature groups stay readable in semantic order', () => {
  const expected = [
    ['climate', 'Dual-side climate'],
    ['local', 'Local intelligence and privacy'],
    ['quiet', 'Quiet hub operation'],
    ['sound', 'Integrated sound'],
    ['companion', 'Sleep companion and bedside controls'],
    ['hygiene', 'Scheduled hygiene cycle'],
    ['comfort', 'Comfort, wake, care, and system details'],
  ];
  const groups = [...html.matchAll(/<article class="product-feature-evaluator__panel" id="feature-([^"]+)"[\s\S]*?<h3>([^<]+)<\/h3>/g)]
    .map(([, id, heading]) => [id, heading]);
  assert.deepEqual(groups, expected);
  assert.equal((html.match(/data-product-feature=/g) || []).length, 7);
  assert.doesNotMatch(html, /data-cinematic|product-cinematic|product-feature--cinematic/);
});

test('primary feature panels use one evidence schema', () => {
  const features = [...html.matchAll(/<article class="product-feature-evaluator__panel"[\s\S]*?<\/article>/g)]
    .map(([feature]) => feature);
  assert.equal(features.length, 7);
  for (const feature of features.slice(0, 6)) {
    assert.match(feature, /What it does/);
    assert.match(feature, /How it works/);
    assert.match(feature, /Why it differs/);
    assert.match(feature, /class="product-feature-evaluator__specs"/);
  }
});

test('feature media is local and remote placeholder photography is gone', () => {
  for (const image of ['prod_dualtemp.png', 'hub-rendering.png', '30dB.png', 'feature-sound.jpg', 'bedside-screen.png', 'mite-free-v2.png', 'product-angle-top.png']) {
    assert.match(html, new RegExp(`src="\\.\\/images\\/${image.replace('.', '\\.')}`));
  }
  assert.doesNotMatch(html, /picsum\.photos/);
  assert.doesNotMatch(html, /under development|PLANNED/);
});

test('hub comparison reserves two equal evidence slots without invented values', () => {
  const hub = html.slice(indexOfOrFail(html, 'id="product-hub"'), indexOfOrFail(html, 'id="product-compatibility"'));
  assert.equal((hub.match(/data-hub-image-slot=/g) || []).length, 2);
  assert.match(hub, /data-hub-image-slot="ordinary"/);
  assert.match(hub, /data-hub-image-slot="honeysleep"/);
  assert.equal((hub.match(/data-hub-comparison-row=/g) || []).length, 4);
  assert.match(hub, /Confirmed hardware detail will accompany the supplied reference images\./);
  assert.doesNotMatch(hub, /faster|more powerful|superior|\b\d+\s*(?:GHz|GB|TOPS)\b/i);
});
```

- [ ] **Step 2: Run the new feature tests and verify failure**

Run:

```powershell
node --test --test-name-pattern="seven feature groups|primary feature panels|feature media|hub comparison" product.test.js
```

Expected: failures for missing `product-feature-evaluator__panel` and `product-hub`.

- [ ] **Step 3: Replace the current product-features runways with the evaluator shell**

Use this section wrapper and anchor index:

```html
      <section class="product-feature-evaluator" id="product-features" aria-labelledby="product-features-heading">
        <div class="product-shell">
          <header class="product-section-heading product-feature-evaluator__heading" data-reveal>
            <p class="product-kicker">Complete feature index</p>
            <h2 id="product-features-heading">Every function, explained the same way.</h2>
            <p>See what each function does, how it works, and what makes it different from a single-purpose sleep product.</p>
          </header>
          <div class="product-feature-evaluator__layout">
            <nav class="product-feature-index" aria-label="Product features">
              <a href="#feature-climate" aria-current="location"><span>01</span>Dual-side climate</a>
              <a href="#feature-local"><span>02</span>Local intelligence</a>
              <a href="#feature-quiet"><span>03</span>Quiet hub</a>
              <a href="#feature-sound"><span>04</span>Integrated sound</a>
              <a href="#feature-companion"><span>05</span>Sleep companion</a>
              <a href="#feature-hygiene"><span>06</span>Hygiene cycle</a>
              <a href="#feature-comfort"><span>07</span>Comfort and care</a>
            </nav>
            <div class="product-feature-evaluator__panels">
              <!-- Place the seven article blocks below here in index order: climate, local, quiet, sound, companion, hygiene, comfort. -->
            </div>
          </div>
        </div>
      </section>
```

The comment in the planning example is not part of final markup. Insert all seven articles before running tests.

- [ ] **Step 4: Add the complete climate article**

Use this structure as the exact schema for primary features:

```html
<article class="product-feature-evaluator__panel" id="feature-climate" data-product-feature="climate">
  <figure class="product-feature-evaluator__media" data-reveal>
    <img src="./images/prod_dualtemp.png" width="1672" height="941" alt="A couple sleeping under independently warmed and cooled sides of the HoneySleep mattress system" loading="lazy" decoding="async" />
  </figure>
  <div class="product-feature-evaluator__content" data-reveal>
    <p class="product-feature-evaluator__number">01 / Climate</p>
    <h3>Dual-side climate</h3>
    <p>Each sleeper can use a different temperature profile while HoneySleep adjusts both sides independently through the night.</p>
    <dl class="product-feature-evaluator__evidence">
      <div><dt>What it does</dt><dd>Keeps each side at its own temperature.</dd></div>
      <div><dt>How it works</dt><dd>The cover and hub manage two independent circulation zones.</dd></div>
      <div><dt>Why it differs</dt><dd>It can respond beyond one fixed bedtime setting without replacing the mattress.</dd></div>
    </dl>
    <ul class="product-feature-evaluator__specs"><li>59&deg;F&ndash;110&deg;F system range</li><li>Independent overnight profiles</li><li>US Queen, King, and California King</li></ul>
  </div>
</article>
```

- [ ] **Step 5: Add the remaining five primary feature articles with exact content**

Use the same `<article>`, figure, content, evidence `dl`, and specs `ul` structure. Populate them from this complete content map:

| ID / data value | Image | H3 | Intro | What it does | How it works | Why it differs | Specs |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `feature-local` / `local` | `hub-rendering.png` | Local intelligence and privacy | Core sleep processing runs on the bedside hub instead of depending on a remote service. | Keeps core sleep history and adjustments on device by default. | The hub processes movement and sleep-pattern inputs locally. | Core adjustments continue offline and do not require a monthly plan. | On device by default; Core adjustments work offline; No subscription for core use |
| `feature-quiet` / `quiet` | `30dB.png` | Quiet hub operation | The hub combines processing and climate hardware beside the bed while targeting quiet bedroom operation. | Runs the climate and processing system through the night. | Four fans manage airflow around the processor and climate hardware. | The system is designed for continuous bedroom use rather than daytime computing. | 30 dB design target at 1 metre; Four-fan airflow; Bedside enclosure |
| `feature-sound` / `sound` | `feature-sound.jpg` | Integrated sound | White noise, rain, music, and sleep audio play through the cover. | Brings sleep sound across the bed without earbuds. | Audio hardware is integrated into the cover and controlled from the companion. | It removes a separate wearable, loose speaker, and charging routine. | White noise and soundscapes; Music playback; No wearable required |
| `feature-companion` / `companion` | `bedside-screen.png` | Sleep companion and bedside controls | Review sleep insights and control the night without reaching for a phone. | Controls temperature, alarms, music, and the night light from the bedside. | The companion connects to the local hub and presents nightly trends and controls. | It keeps core nighttime actions in one dedicated bedside interface. | Sleep insights; Dual-zone control; Alarms, music, and night light |
| `feature-hygiene` / `hygiene` | `mite-free-v2.png` | Scheduled hygiene cycle | A scheduled heat cycle supports cover hygiene without chemical sprays or a separate treatment before bed. | Runs a controlled mite-removal cycle on a schedule. | The system applies a managed heat cycle through the cover. | Hygiene support is built into the product rather than added as a manual chemical treatment. | 97% mite-removal claim; Scheduled heat cycle; No chemical spray |

Use the current local image dimensions and existing meaningful alt text from `product.html`. Do not keep the current `Display under development`, `Feature rendering`, or `PLANNED` labels.

- [ ] **Step 6: Add the comfort and care article**

```html
<article class="product-feature-evaluator__panel product-feature-evaluator__panel--details" id="feature-comfort" data-product-feature="comfort">
  <figure class="product-feature-evaluator__media" data-reveal>
    <img src="./images/product-angle-top.png" width="1672" height="941" alt="Top view of the HoneySleep cover, hub, and bedside companion" loading="lazy" decoding="async" />
  </figure>
  <div class="product-feature-evaluator__content" data-reveal>
    <p class="product-feature-evaluator__number">07 / Daily use</p>
    <h3>Comfort, wake, care, and system details</h3>
    <p>The smaller functions that determine how HoneySleep feels to own every night.</p>
    <dl class="product-detail-index">
      <div><dt>Gentle vibration wake</dt><dd>A quiet bedside cue for the start of the morning.</dd></div>
      <div><dt>Bedside controls</dt><dd>Make warmer or cooler adjustments without reaching for a phone.</dd></div>
      <div><dt>Skin-soft cover</dt><dd>A smooth, breathable surface selected for nightly contact.</dd></div>
      <div><dt>Easy to wash</dt><dd>Detach the electronics before machine washing the cover.</dd></div>
      <div><dt>Water-care alerts</dt><dd>Maintenance guidance when the circulation system needs attention.</dd></div>
      <div><dt>Silver-ion water care</dt><dd>Supports a cleaner internal water path between care cycles.</dd></div>
      <div><dt>Accessory-ready system</dt><dd>Reserved support for future pillow and blanket accessories.</dd></div>
      <div><dt>Built-in soundscapes</dt><dd>White noise, rain, and sleep audio arrive through the cover.</dd></div>
    </dl>
  </div>
</article>
```

- [ ] **Step 7: Add the hub image-slot and evidence-row section**

Insert after the feature evaluator:

```html
      <section class="product-hub-compare" id="product-hub" aria-labelledby="product-hub-heading">
        <div class="product-shell">
          <header class="product-section-heading product-hub-compare__heading" data-reveal>
            <p class="product-kicker">Hardware comparison</p>
            <h2 id="product-hub-heading">See the difference inside the hub.</h2>
            <p>The two chip-panel references will use the same scale and crop so the hardware can be compared directly.</p>
          </header>
          <div class="product-hub-compare__images" data-reveal>
            <figure class="product-hub-compare__slot" data-hub-image-slot="ordinary"><div role="img" aria-label="Reserved image area for an ordinary hub chip panel"></div><figcaption>Ordinary hub chip panel</figcaption></figure>
            <figure class="product-hub-compare__slot" data-hub-image-slot="honeysleep"><div role="img" aria-label="Reserved image area for the HoneySleep hub chip panel"></div><figcaption>HoneySleep hub chip panel</figcaption></figure>
          </div>
          <div class="product-hub-compare__rows" data-reveal>
            <div data-hub-comparison-row="processing"><strong>Processing architecture</strong><p>Confirmed hardware detail will accompany the supplied reference images.</p></div>
            <div data-hub-comparison-row="thermal"><strong>Thermal management</strong><p>Confirmed hardware detail will accompany the supplied reference images.</p></div>
            <div data-hub-comparison-row="connectivity"><strong>Connectivity</strong><p>Confirmed hardware detail will accompany the supplied reference images.</p></div>
            <div data-hub-comparison-row="expansion"><strong>Expansion support</strong><p>Confirmed hardware detail will accompany the supplied reference images.</p></div>
          </div>
        </div>
      </section>
```

- [ ] **Step 8: Run the full product test file**

Run:

```powershell
node --test product.test.js
```

Expected: all updated product structure tests pass; there are no remaining cinematic assertions.

- [ ] **Step 9: Commit the feature evaluator**

```powershell
git add -- product.html product.test.js
git diff --cached --check
git commit -m "feat: add detailed product feature evaluator"
```

### Task 4: Build decision support and the semantic two-step form

**Files:**
- Modify: `product.test.js`
- Modify: `product.html:289-503`

- [ ] **Step 1: Add failing decision and form structure tests**

```js
test('compatibility and setup remove fit objections before the form', () => {
  const compatibility = html.slice(indexOfOrFail(html, 'id="product-compatibility"'), indexOfOrFail(html, 'id="product-specs"'));
  assert.match(compatibility, /Queen, King, and California King/);
  assert.match(compatibility, /8&ndash;16 inches/);
  assert.match(compatibility, /most adjustable bases/);
  assert.equal((compatibility.match(/class="product-setup__step"/g) || []).length, 3);
  assert.deepEqual(
    [...compatibility.matchAll(/<h3>([^<]+)<\/h3>/g)].map(([, heading]) => heading),
    ['Fit the cover', 'Connect the hub', 'Place the companion'],
  );
});

test('specifications and assurances stay visible before the FAQ', () => {
  const specs = html.slice(indexOfOrFail(html, 'id="product-specs"'), indexOfOrFail(html, 'id="product-faq"'));
  for (const value of ['59&deg;F&ndash;110&deg;F system range', 'mmWave movement and sleep patterns', '30 dB design target at 1 metre', 'On device by default', 'Core adjustments continue offline']) {
    assert.match(specs, new RegExp(value));
  }
  assert.match(specs, /href="\.\/support-returns\.html"/);
  assert.match(specs, /href="\.\/support-warranty\.html"/);
  assert.match(specs, /href="\.\/support-shipping\.html"/);
});

test('FAQ contains purchase-stage questions without compatibility contradictions', () => {
  const faq = html.slice(indexOfOrFail(html, 'id="product-faq"'), indexOfOrFail(html, 'id="product-waitlist"'));
  for (const question of ['Why is there no subscription?', 'What happens to my sleep data?', 'What happens during an internet or power outage?', 'When will pricing and ordering be available?']) {
    assert.match(faq, new RegExp(question.replace('?', '\\?')));
  }
  assert.match(faq, /Queen, King, and California King/);
});

test('qualified waitlist has two accessible steps and four data fields', () => {
  const form = html.slice(indexOfOrFail(html, 'id="product-waitlist-form"'), indexOfOrFail(html, '</form>', indexOfOrFail(html, 'id="product-waitlist-form"')));
  assert.equal((form.match(/data-waitlist-step=/g) || []).length, 2);
  assert.match(form, /name="mattressSize"/);
  assert.match(form, /value="california-king"/);
  assert.match(form, /name="sleepProblem"/);
  assert.match(form, /name="purchaseTiming"/);
  assert.match(form, /name="email"/);
  assert.match(form, /data-waitlist-next/);
  assert.match(form, /data-waitlist-back/);
  assert.match(form, /No payment required/);
  assert.match(form, /Pricing is shared before ordering/);
  assert.equal((form.match(/data-field-error=/g) || []).length, 4);
  assert.doesNotMatch(form, /data-waitlist-step="1"[^>]*hidden/);
  assert.match(html, /data-product-waitlist-success[^>]*hidden/);
});
```

- [ ] **Step 2: Run the decision tests and verify failure**

Run:

```powershell
node --test --test-name-pattern="compatibility and setup|specifications and assurances|FAQ contains|qualified waitlist" product.test.js
```

Expected: failures for missing `product-compatibility` and two waitlist steps.

- [ ] **Step 3: Replace current setup/proof/assurance sections with compatibility and specifications**

Add `#product-compatibility` with three open fit items and the existing three setup steps. Use these exact facts: `Queen, King, and California King`, `8&ndash;16 inches`, and `Works with most adjustable bases`.

Add `#product-specs` with this specification list:

```html
<dl class="product-spec-index">
  <div><dt>Sizes</dt><dd>US Queen, US King, California King</dd></div>
  <div><dt>Mattress depth</dt><dd>8&ndash;16 inches</dd></div>
  <div><dt>Temperature range</dt><dd>59&deg;F&ndash;110&deg;F system range</dd></div>
  <div><dt>Sensing</dt><dd>mmWave movement and sleep patterns</dd></div>
  <div><dt>Noise</dt><dd>30 dB design target at 1 metre</dd></div>
  <div><dt>Data location</dt><dd>On device by default</dd></div>
  <div><dt>Offline use</dt><dd>Core adjustments continue offline</dd></div>
  <div><dt>Cover care</dt><dd>Detachable electronics, machine washable</dd></div>
</dl>
```

Keep assurance links as open rows with `No subscription for core use`, `30-night trial`, `Two-year warranty`, and `Free US shipping`. Link the last three to the existing support pages.

- [ ] **Step 4: Replace the FAQ with the approved purchase-stage set**

Use native `details` and `summary` for these seven questions and answers:

```html
<details><summary>Why is there no subscription?</summary><p>The hub performs core processing locally, so normal climate adjustments do not require a recurring cloud service.</p></details>
<details><summary>What happens to my sleep data?</summary><p>Sleep history stays on the device by default. Optional sharing remains a separate choice.</p></details>
<details><summary>Does HoneySleep fit my mattress and adjustable base?</summary><p>HoneySleep is designed for US Queen, King, and California King mattresses between 8 and 16 inches deep and works with most adjustable bases.</p></details>
<details><summary>How do I wash the cover?</summary><p>Detach the electronics before machine washing the production cover according to its care instructions.</p></details>
<details><summary>What happens during an internet or power outage?</summary><p>Core adjustments continue without internet. After power returns, the hub restarts and resumes with saved settings.</p></details>
<details><summary>What is included in the system?</summary><p>The system includes the smart cover, hub, bedside companion, cables, and power adapter.</p></details>
<details><summary>When will pricing and ordering be available?</summary><p>HoneySleep is in private preview. Waitlist members receive pricing, availability, and launch access before public ordering.</p></details>
```

- [ ] **Step 5: Add the exact two-step form markup**

Replace the current visual CTA and email-only form with a normal-flow `#product-waitlist` section. Use two fieldsets:

```html
<form class="product-waitlist" id="product-waitlist-form" novalidate>
  <p class="product-waitlist__promise">No payment required. Pricing is shared before ordering.</p>
  <ol class="product-waitlist__progress" aria-label="Waitlist progress">
    <li data-waitlist-indicator="0" aria-current="step">Your sleep setup</li>
    <li data-waitlist-indicator="1">Your timing</li>
  </ol>
  <fieldset data-waitlist-step="0">
    <legend>Step 1 of 2: Your sleep setup</legend>
    <div class="product-waitlist__field" role="group" aria-describedby="product-waitlist-size-error">
      <p>Mattress size</p>
      <label><input type="radio" name="mattressSize" value="queen" required /> Queen</label>
      <label><input type="radio" name="mattressSize" value="king" /> King</label>
      <label><input type="radio" name="mattressSize" value="california-king" /> California King</label>
      <label><input type="radio" name="mattressSize" value="not-sure" /> Not sure</label>
      <p id="product-waitlist-size-error" data-field-error="mattressSize" role="alert"></p>
    </div>
    <div class="product-waitlist__field" role="group" aria-describedby="product-waitlist-problem-error">
      <p>Primary sleep problem</p>
      <label><input type="radio" name="sleepProblem" value="temperature" required /> Sleep temperature</label>
      <label><input type="radio" name="sleepProblem" value="partner-temperature" /> Different partner preferences</label>
      <label><input type="radio" name="sleepProblem" value="sleep-tracking" /> Sleep tracking</label>
      <label><input type="radio" name="sleepProblem" value="bedroom-devices" /> Too many bedroom devices</label>
      <label><input type="radio" name="sleepProblem" value="other" /> Other</label>
      <p id="product-waitlist-problem-error" data-field-error="sleepProblem" role="alert"></p>
    </div>
    <button type="button" data-waitlist-next>Continue</button>
  </fieldset>
  <fieldset data-waitlist-step="1">
    <legend>Step 2 of 2: Your timing</legend>
    <label for="product-waitlist-timing">Purchase timing</label>
    <select id="product-waitlist-timing" name="purchaseTiming" required aria-describedby="product-waitlist-timing-error">
      <option value="">Select timing</option>
      <option value="within-3-months">Within 3 months</option>
      <option value="3-6-months">3 to 6 months</option>
      <option value="6-12-months">6 to 12 months</option>
      <option value="researching">Researching</option>
    </select>
    <p id="product-waitlist-timing-error" data-field-error="purchaseTiming" role="alert"></p>
    <label for="product-waitlist-email">Email address</label>
    <input id="product-waitlist-email" name="email" type="email" autocomplete="email" required aria-describedby="product-waitlist-email-error" />
    <p id="product-waitlist-email-error" data-field-error="email" role="alert"></p>
    <div class="product-waitlist__actions">
      <button type="button" data-waitlist-back>Back</button>
      <button type="submit">Join the private preview</button>
    </div>
  </fieldset>
  <p class="product-waitlist__status" id="product-waitlist-status" role="status" aria-live="polite"></p>
</form>
<div class="product-waitlist-success" data-product-waitlist-success hidden tabindex="-1">
  <p class="product-kicker">Private preview</p>
  <h3>You are on the list.</h3>
  <p>We will email product availability, pricing, and early launch access.</p>
</div>
```

Add a separate fixed mobile anchor after the main element:

```html
<a class="product-mobile-cta" href="#product-waitlist">Check compatibility and join</a>
```

- [ ] **Step 6: Run all product structure tests**

Run:

```powershell
node --test product.test.js
```

Expected: all structure tests pass and no test references the removed visual CTA image.

- [ ] **Step 7: Commit decision-support markup**

```powershell
git add -- product.html product.test.js
git diff --cached --check
git commit -m "feat: add product decision and waitlist flow"
```

### Task 5: Implement the evaluator visual system and responsive contracts

**Files:**
- Modify: `product.test.js`
- Modify: `product.css:1-2192`

- [ ] **Step 1: Add failing CSS contract tests**

```js
test('product evaluator uses stable grids and sticky local navigation', () => {
  assert.match(css, /\.product-local-nav\s*\{[^}]*position:\s*sticky;/s);
  assert.match(css, /\.product-local-nav\s*\{[^}]*top:\s*var\(--product-ribbon-height,\s*66px\);/s);
  assert.match(css, /\.product-evaluator__heading\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1\.15fr\) minmax\(18rem,\s*0\.85fr\);/s);
  assert.match(css, /\.product-evaluator__proof\s*\{[^}]*grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\);/s);
});

test('feature index is sticky but releases before the hub section', () => {
  assert.match(css, /\.product-feature-index\s*\{[^}]*position:\s*sticky;/s);
  assert.doesNotMatch(css, /\.product-feature-index\s*\{[^}]*position:\s*fixed;/s);
  assert.match(css, /\.product-feature-evaluator__layout\s*\{[^}]*grid-template-columns:\s*minmax\(11rem,\s*0\.26fr\) minmax\(0,\s*0\.74fr\);/s);
});

test('hub media and form controls have stable responsive dimensions', () => {
  assert.match(css, /\.product-hub-compare__images\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\);/s);
  assert.match(css, /\.product-hub-compare__slot > div\s*\{[^}]*aspect-ratio:\s*16\s*\/\s*10;/s);
  assert.match(css, /\.product-waitlist fieldset\s*\{[^}]*min-width:\s*0;/s);
  assert.match(css, /@media \(max-width:\s*720px\)[\s\S]*\.product-mobile-cta\s*\{[^}]*display:\s*flex;/s);
});

test('mobile comparison does not require page-level horizontal scrolling', () => {
  assert.match(css, /@media \(max-width:\s*720px\)[\s\S]*\.product-category-table[\s\S]*display:\s*block;/s);
  assert.match(css, /@media \(max-width:\s*720px\)[\s\S]*\.product-category-table tr[\s\S]*grid-template-columns:\s*minmax\(0,\s*1fr\);/s);
});

test('cinematic styling and decorative radial orbs are removed', () => {
  assert.doesNotMatch(css, /product-cinematic|has-cinematic-scroll/);
  assert.doesNotMatch(css, /\.product-page::before\s*\{[^}]*radial-gradient/s);
});
```

- [ ] **Step 2: Run CSS tests and verify failure**

Run:

```powershell
node --test --test-name-pattern="stable grids|feature index is sticky|hub media|mobile comparison|cinematic styling" product.test.js
```

Expected: failures for missing evaluator selectors and remaining cinematic CSS.

- [ ] **Step 3: Replace page-level variables and remove the decorative radial background**

Use:

```css
.product-page {
  --product-shell: min(1240px, calc(100% - 48px));
  --product-paper: #f2f3ee;
  --product-muted: #a4aeaa;
  --product-faint: #78847f;
  --product-line: #293431;
  --product-line-strong: #42504c;
  --product-accent: #75cbc6;
  --product-accent-dark: #102d2a;
  --product-bg: #080d0c;
  --product-panel: #101715;
  --product-panel-soft: #141d1a;
  --product-radius: 6px;
  background: var(--product-bg);
  color: var(--product-paper);
}

.product-page::before { content: none; }
```

Do not use negative letter spacing or viewport-width font scaling. Use fixed breakpoint sizes: `3.75rem` for the evaluator H1 on desktop, `3rem` below 960px, and `2.25rem` below 720px, all with `letter-spacing: 0`.

- [ ] **Step 4: Add local navigation and opening evaluator layouts**

```css
.product-local-nav {
  position: sticky;
  top: var(--product-ribbon-height, 66px);
  z-index: 12;
  border-bottom: 1px solid var(--product-line);
  background: rgba(8, 13, 12, 0.94);
  backdrop-filter: blur(14px);
}

.product-local-nav__inner {
  min-height: 48px;
  display: flex;
  align-items: center;
  gap: 22px;
  overflow-x: auto;
  scrollbar-width: none;
}

.product-local-nav a { flex: none; color: var(--product-muted); text-decoration: none; }
.product-local-nav a[aria-current="location"] { color: var(--product-paper); }
.product-local-nav__cta { margin-left: auto; color: var(--product-accent) !important; }

.product-evaluator { padding: 72px 0 86px; }
.product-evaluator__heading { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(18rem, 0.85fr); gap: 56px; align-items: end; }
.product-evaluator__heading h1 { margin: 0; max-width: 17ch; font-size: 3.75rem; line-height: 1; letter-spacing: 0; text-wrap: balance; }
.product-evaluator__heading > p { max-width: 52ch; margin: 0; color: var(--product-muted); line-height: 1.65; }
.product-evaluator .product-system__stage { margin-top: 34px; }
.product-evaluator__proof { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); margin: 24px 0 0; border-block: 1px solid var(--product-line); }
.product-evaluator__proof-item { padding: 18px 16px; border-right: 1px solid var(--product-line); }
.product-evaluator__proof-item:last-child { border-right: 0; }
.product-evaluator__proof dt { font-weight: 600; }
.product-evaluator__proof dd { margin: 6px 0 0; color: var(--product-muted); line-height: 1.45; }
.product-evaluator__actions { display: flex; justify-content: space-between; align-items: center; gap: 24px; margin-top: 24px; }
.product-evaluator__actions > p { margin: 0; color: var(--product-faint); }
.product-evaluator__actions > div { display: flex; align-items: center; gap: 18px; }
```

Keep the current `.product-explorer__*` rules unchanged unless a selector depends on the removed section name.

- [ ] **Step 5: Add comparison, feature, and hub layout contracts**

```css
.product-category-comparison,
.product-feature-evaluator,
.product-hub-compare,
.product-compatibility,
.product-specifications,
.product-faq,
.product-waitlist-section { padding: 82px 0 92px; border-top: 1px solid var(--product-line); }

.product-category-comparison__table-wrap { margin-top: 34px; }
.product-category-table { width: 100%; border-collapse: collapse; table-layout: fixed; }
.product-category-table th,
.product-category-table td { padding: 14px 12px; border-bottom: 1px solid var(--product-line); text-align: left; vertical-align: top; }
.product-category-table th:first-child { width: 24%; }
.product-category-table th:last-child,
.product-category-table td:last-child { color: var(--product-accent); background: var(--product-panel-soft); }

.product-feature-evaluator__layout { display: grid; grid-template-columns: minmax(11rem, 0.26fr) minmax(0, 0.74fr); gap: 54px; margin-top: 42px; }
.product-feature-index { position: sticky; top: calc(var(--product-ribbon-height, 66px) + var(--product-local-nav-height, 48px) + 24px); align-self: start; }
.product-feature-index a { display: flex; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--product-line); color: var(--product-muted); text-decoration: none; }
.product-feature-index a[aria-current="location"] { color: var(--product-accent); }
.product-feature-evaluator__panel { scroll-margin-top: calc(var(--product-ribbon-height, 66px) + var(--product-local-nav-height, 48px) + 22px); padding: 0 0 72px; }
.product-feature-evaluator__media { position: relative; aspect-ratio: 16 / 10; margin: 0; overflow: hidden; background: var(--product-panel); }
.product-feature-evaluator__media img { width: 100%; height: 100%; object-fit: cover; }
.product-feature-evaluator__content { padding-top: 24px; }
.product-feature-evaluator__content h3 { margin: 8px 0 12px; font-size: 2rem; line-height: 1.1; letter-spacing: 0; }
.product-feature-evaluator__evidence { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 24px; border-block: 1px solid var(--product-line); }
.product-feature-evaluator__evidence > div { padding: 17px; border-right: 1px solid var(--product-line); }
.product-feature-evaluator__evidence > div:last-child { border-right: 0; }
.product-feature-evaluator__specs { display: flex; flex-wrap: wrap; gap: 8px 24px; margin: 16px 0 0; padding: 0; list-style: none; color: var(--product-muted); }
.product-detail-index > div,
.product-hub-compare__rows > div { display: grid; grid-template-columns: minmax(12rem, 0.35fr) minmax(0, 0.65fr); gap: 24px; padding: 14px 0; border-bottom: 1px solid var(--product-line); }
.product-hub-compare__images { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; margin-top: 34px; }
.product-hub-compare__slot { margin: 0; }
.product-hub-compare__slot > div { aspect-ratio: 16 / 10; display: grid; place-items: center; border: 1px dashed var(--product-line-strong); background: var(--product-panel); }
```

- [ ] **Step 6: Add decision, form, and mobile contracts**

Style compatibility and setup as open grids, specifications as label-value rows, assurance links as a single divided list, and the form as an un-nested framed tool. Use `border-radius: 6px` only on the form and controls.

Add these required responsive rules:

```css
.product-mobile-cta { display: none; }
.product-waitlist fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
.product-waitlist.is-enhanced fieldset[hidden],
.product-waitlist-success[hidden] { display: none; }

@media (max-width: 960px) {
  .product-evaluator__heading { grid-template-columns: 1fr; gap: 20px; }
  .product-evaluator__heading h1 { font-size: 3rem; }
  .product-evaluator__proof { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .product-feature-evaluator__layout { grid-template-columns: minmax(9rem, 0.24fr) minmax(0, 0.76fr); gap: 30px; }
}

@media (max-width: 720px) {
  .product-page { --product-shell: calc(100% - 32px); padding-bottom: 72px; }
  .product-local-nav__inner { gap: 18px; }
  .product-local-nav__cta { display: none; }
  .product-evaluator { padding-top: 44px; }
  .product-evaluator__heading h1 { font-size: 2.25rem; }
  .product-evaluator__proof { grid-template-columns: 1fr 1fr; }
  .product-evaluator__actions { align-items: flex-start; flex-direction: column; }
  .product-feature-evaluator__layout { grid-template-columns: 1fr; }
  .product-feature-index { position: static; display: flex; overflow-x: auto; }
  .product-feature-index a { flex: none; padding: 10px 12px; border: 1px solid var(--product-line); }
  .product-feature-evaluator__evidence,
  .product-hub-compare__images { grid-template-columns: 1fr; }
  .product-category-table,
  .product-category-table tbody { display: block; }
  .product-category-table thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); }
  .product-category-table tr { display: grid; grid-template-columns: minmax(0, 1fr); margin-bottom: 14px; border: 1px solid var(--product-line); }
  .product-category-table th,
  .product-category-table td { width: auto !important; border-bottom: 1px solid var(--product-line); }
  .product-category-table td::before { content: attr(data-category); display: block; margin-bottom: 4px; color: var(--product-faint); font-size: 0.75rem; }
  .product-mobile-cta { position: fixed; left: 12px; right: 12px; bottom: max(10px, env(safe-area-inset-bottom)); z-index: 20; min-height: 50px; display: flex; align-items: center; justify-content: center; background: var(--product-accent); color: #07100f; text-decoration: none; }
}

@media (prefers-reduced-motion: reduce) {
  .product-page *, .product-page *::before, .product-page *::after { scroll-behavior: auto !important; transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; }
}
```

Add `data-category` attributes to each comparison `td` in `product.html` so the mobile labels remain meaningful.

- [ ] **Step 7: Run product CSS tests**

Run:

```powershell
node --test product.test.js
```

Expected: all product structure and CSS contracts pass.

- [ ] **Step 8: Commit the evaluator visual system**

```powershell
git add -- product.css product.html product.test.js
git diff --cached --check
git commit -m "style: build responsive product evaluator"
```

### Task 6: Replace cinematic JavaScript with navigation, analytics, and form behavior

**Files:**
- Modify: `product.test.js`
- Modify: `product.js:1-298`
- Modify: `product-explorer.js:95-108`
- Modify: `package.json`
- Modify: `package-lock.json`

- [ ] **Step 1: Add failing JavaScript contracts**

```js
test('product controller has no cinematic runtime dependency', () => {
  assert.doesNotMatch(script, /gsap|ScrollTrigger|data-cinematic|setupCinematicScroll/);
  assert.match(script, /data-product-local-nav/);
  assert.match(script, /data-waitlist-next/);
  assert.match(script, /mattressSize/);
  assert.match(script, /sleepProblem/);
  assert.match(script, /purchaseTiming/);
  assert.equal(packageJson.dependencies?.gsap, undefined);
});

test('product form submits qualification data and has inline recovery states', () => {
  assert.match(script, /source:\s*'Product'/);
  assert.match(script, /mattressSize/);
  assert.match(script, /sleepProblem/);
  assert.match(script, /purchaseTiming/);
  assert.match(script, /data-field-error/);
  assert.match(script, /firstInvalid\.focus\(\)/);
  assert.match(script, /data-product-waitlist-success/);
  assert.doesNotMatch(script, /window\.alert|alert\(/);
});

test('product analytics avoids personal data', () => {
  assert.match(script, /honeysleep:product/);
  assert.match(script, /product_waitlist_submitted/);
  assert.doesNotMatch(script, /trackProductEvent\([^\n]*email/);
  assert.match(explorerScript, /product:explorer-select/);
});
```

- [ ] **Step 2: Run focused controller tests and verify failure**

Run:

```powershell
node --test --test-name-pattern="no cinematic runtime|form submits qualification|analytics avoids" product.test.js
```

Expected: failures for current GSAP imports and email-only payload.

- [ ] **Step 3: Preserve the menu controller and simplify reveal behavior**

Keep the existing menu setup through its resize listener. Replace the current cinematic-filtered reveal list with:

```js
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealItems = [...document.querySelectorAll('[data-reveal]')];

if (reducedMotion || !('IntersectionObserver' in window)) {
  revealItems.forEach((item) => item.classList.add('is-visible'));
} else if (page && revealItems.length) {
  page.classList.add('is-reveal-ready');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
}
```

- [ ] **Step 4: Add ribbon measurement and active anchor tracking**

```js
const ribbon = document.querySelector('.product-ribbon');
const localNav = document.querySelector('[data-product-local-nav]');

const syncStickyHeights = () => {
  const ribbonHeight = Math.ceil(ribbon?.getBoundingClientRect().height || 0);
  const localNavHeight = Math.ceil(localNav?.getBoundingClientRect().height || 0);
  if (ribbonHeight) page?.style.setProperty('--product-ribbon-height', `${ribbonHeight}px`);
  if (localNavHeight) page?.style.setProperty('--product-local-nav-height', `${localNavHeight}px`);
};

syncStickyHeights();
if ('ResizeObserver' in window) {
  const stickyObserver = new ResizeObserver(syncStickyHeights);
  if (ribbon) stickyObserver.observe(ribbon);
  if (localNav) stickyObserver.observe(localNav);
}

const observeNavigation = (nav, selector) => {
  if (!nav || !('IntersectionObserver' in window)) return;
  const links = [...nav.querySelectorAll(`a[href^="#"]`)];
  const targets = links.map((link) => document.querySelector(link.hash)).filter(Boolean);
  const visible = new Set();
  const setCurrent = (target) => links.forEach((link) => {
    if (link.hash === `#${target.id}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target));
    const active = targets.find((target) => visible.has(target));
    if (active) setCurrent(active);
  }, { rootMargin: '-32% 0px -60% 0px', threshold: 0 });
  targets.forEach((target) => observer.observe(target));
};

observeNavigation(localNav);
observeNavigation(document.querySelector('.product-feature-index'));
```

Remove the complete GSAP import, controller, cleanup, and page lifecycle block.

- [ ] **Step 5: Add a PII-free product analytics adapter**

```js
const trackProductEvent = (event, detail = {}) => {
  const payload = { event, ...detail };
  window.dataLayer?.push(payload);
  window.dispatchEvent(new CustomEvent('honeysleep:product', { detail: payload }));
};

document.addEventListener('product:explorer-select', (event) => {
  trackProductEvent('product_explorer_selected', { feature: event.detail.part });
});

document.querySelectorAll('.product-feature-index a').forEach((link) => {
  link.addEventListener('click', () => trackProductEvent('product_feature_selected', { feature: link.hash.slice(1) }));
});

document.querySelectorAll('a[href="#product-waitlist"]').forEach((link) => {
  link.addEventListener('click', () => trackProductEvent('product_waitlist_cta_selected', { placement: link.className || 'local-nav' }));
});
```

Add the milestone observer exactly as follows. It emits each reach event once and never receives form values:

```js
const milestoneTargets = [
  ['#product-comparison', 'product_comparison_reached'],
  ['#product-hub', 'product_hub_reached'],
].map(([selector, event]) => ({ node: document.querySelector(selector), event })).filter(({ node }) => node);
const reached = new Set();
if (milestoneTargets.length && 'IntersectionObserver' in window) {
  const milestoneObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const target = milestoneTargets.find(({ node }) => node === entry.target);
      if (!entry.isIntersecting || !target || reached.has(target.event)) return;
      reached.add(target.event);
      trackProductEvent(target.event);
      milestoneObserver.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -45% 0px', threshold: 0.1 });
  milestoneTargets.forEach(({ node }) => milestoneObserver.observe(node));
}
```

Do not include email addresses or free-form values in any analytics payload.

- [ ] **Step 6: Add the two-step form controller**

Replace the current email-only form block with:

```js
const form = document.getElementById('product-waitlist-form');
const status = document.getElementById('product-waitlist-status');
const success = document.querySelector('[data-product-waitlist-success]');

if (form && status && success) {
  const steps = [...form.querySelectorAll('[data-waitlist-step]')];
  const indicators = [...form.querySelectorAll('[data-waitlist-indicator]')];
  const errors = new Map([...form.querySelectorAll('[data-field-error]')].map((node) => [node.dataset.fieldError, node]));
  const fieldNames = [
    ['mattressSize', 'Choose a mattress size.'],
    ['sleepProblem', 'Choose your primary sleep problem.'],
    ['purchaseTiming', 'Choose a purchase timeframe.'],
    ['email', 'Enter a valid email address.'],
  ];
  let currentStep = 0;

  const controlsFor = (name) => [...form.elements].filter((control) => control.name === name);
  const valueFor = (name) => {
    const controls = controlsFor(name);
    const radio = controls.find((control) => control.type === 'radio' && control.checked);
    return radio ? radio.value : controls[0]?.value.trim() || '';
  };
  const setError = (name, message = '') => {
    const error = errors.get(name);
    if (error) error.textContent = message;
  };
  const validateField = (name, message) => {
    const controls = controlsFor(name);
    const valid = name === 'email'
      ? Boolean(controls[0]?.validity.valid && valueFor(name))
      : Boolean(valueFor(name));
    setError(name, valid ? '' : message);
    return valid;
  };
  const validateNames = (names) => {
    const invalid = fieldNames.filter(([name]) => names.includes(name)).filter(([name, message]) => !validateField(name, message));
    if (invalid.length) {
      const firstInvalid = controlsFor(invalid[0][0])[0];
      firstInvalid.focus();
      trackProductEvent('product_waitlist_validation_failed', { field: invalid[0][0] });
      return false;
    }
    return true;
  };
  const showStep = (index, { focus = true } = {}) => {
    currentStep = index;
    steps.forEach((step, stepIndex) => { step.hidden = stepIndex !== index; });
    indicators.forEach((indicator, stepIndex) => {
      if (stepIndex === index) indicator.setAttribute('aria-current', 'step');
      else indicator.removeAttribute('aria-current');
    });
    if (focus) steps[index].querySelector('input, select, button')?.focus();
  };

  form.classList.add('is-enhanced');
  showStep(0, { focus: false });

  form.querySelector('[data-waitlist-next]')?.addEventListener('click', () => {
    if (!validateNames(['mattressSize', 'sleepProblem'])) return;
    trackProductEvent('product_waitlist_step_1_completed');
    showStep(1);
  });
  form.querySelector('[data-waitlist-back]')?.addEventListener('click', () => showStep(0));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!validateNames(['purchaseTiming', 'email'])) return;
    const submitButton = form.querySelector('button[type="submit"]');
    status.textContent = 'Adding you to the private preview...';
    form.setAttribute('aria-busy', 'true');
    if (submitButton) submitButton.disabled = true;

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: valueFor('email'),
          source: 'Product',
          mattressSize: valueFor('mattressSize'),
          sleepProblem: valueFor('sleepProblem'),
          purchaseTiming: valueFor('purchaseTiming'),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error('Waitlist submission failed');
      form.hidden = true;
      success.hidden = false;
      success.focus();
      trackProductEvent('product_waitlist_submitted');
    } catch (_) {
      status.textContent = "We couldn't add you right now. Please try again.";
      status.classList.add('is-error');
    } finally {
      form.removeAttribute('aria-busy');
      if (submitButton) submitButton.disabled = false;
    }
  });
}
```

- [ ] **Step 7: Add the explorer selection event without changing behavior**

Inside the existing hotspot click listener in `product-explorer.js`, immediately after `updateFeature(part, shouldFocus)` and before the existing perspective-restore status branch, add:

```js
root.dispatchEvent(new CustomEvent('product:explorer-select', {
  bubbles: true,
  detail: { part, focused: shouldFocus },
}));
```

Do not change `FEATURES`, `HOTSPOT_POSITIONS`, zoom scale values, click toggling, Escape handling, or initial selection.

- [ ] **Step 8: Remove the unused GSAP dependency**

Run:

```powershell
npm uninstall gsap
```

Expected: `package.json` no longer lists GSAP and the package-lock removes `node_modules/gsap` metadata.

- [ ] **Step 9: Run controller and waitlist tests**

```powershell
node --test product.test.js waitlist.test.js
```

Expected: all tests pass with no GSAP references.

- [ ] **Step 10: Commit product behavior**

```powershell
git add -- product.js product-explorer.js product.test.js package.json package-lock.json
git diff --cached --check
git commit -m "feat: add product evaluator interactions"
```

### Task 7: Localize new evaluator copy and dynamic states

**Files:**
- Modify: `localization.test.js:100-180`
- Modify: `localization.js:1-400`
- Modify: `product.css:2150-end`

- [ ] **Step 1: Replace outdated product-copy assertions**

Update the product localization test to assert the new source strings:

```js
test('Chinese product copy covers the evaluator and qualified waitlist', () => {
  const { translateValue } = require('./localization');

  assert.equal(translateValue('One system instead of four separate sleep products.', 'zh-CN'), 'ä¸€å¥—ç³»ç»Ÿï¼Œä»£æ›¿å››ç±»åˆ†æ•£çš„ç¡çœ äº§å“ã€‚');
  assert.equal(translateValue('Category comparison', 'zh-CN'), 'äº§å“ç±»åž‹å¯¹æ¯”');
  assert.equal(translateValue('Every function, explained the same way.', 'zh-CN'), 'æ¯é¡¹åŠŸèƒ½ï¼Œéƒ½ç”¨åŒæ ·æ¸…æ™°çš„æ–¹å¼è¯´æ˜Žã€‚');
  assert.equal(translateValue('See the difference inside the hub.', 'zh-CN'), 'çœ‹è§ä¸­æž¢å†…éƒ¨çš„å·®å¼‚ã€‚');
  assert.equal(translateValue('Mattress size', 'zh-CN'), 'åºŠåž«å°ºå¯¸');
  assert.equal(translateValue('Primary sleep problem', 'zh-CN'), 'ä¸»è¦ç¡çœ å›°æ‰°');
  assert.equal(translateValue('Purchase timing', 'zh-CN'), 'è®¡åˆ’è´­ä¹°æ—¶é—´');
  assert.equal(translateValue('Choose a mattress size.', 'zh-CN'), 'è¯·é€‰æ‹©åºŠåž«å°ºå¯¸ã€‚');
  assert.equal(translateValue('Adding you to the private preview...', 'zh-CN'), 'æ­£åœ¨åŠ å…¥æŠ¢å…ˆä½“éªŒåå•...');
});
```

- [ ] **Step 2: Run the localization test and verify failure**

Run:

```powershell
node --test --test-name-pattern="Chinese product copy covers the evaluator" localization.test.js
```

Expected: the first new source string is returned untranslated.

- [ ] **Step 3: Add exact Chinese mappings for every new interface term**

Add the tested pairs above and these exact mappings to `ZH`:

```js
'The complete sleep system': 'å®Œæ•´ç¡çœ ç³»ç»Ÿ',
'HoneySleep | One integrated sleep system': 'HoneySleep | ä¸€å¥—é›†æˆçš„ç¡çœ ç³»ç»Ÿ',
'Overview': 'æ¦‚è§ˆ',
'Compare': 'å¯¹æ¯”',
'Features': 'åŠŸèƒ½',
'Hub': 'ä¸­æž¢',
'Specs': 'å‚æ•°',
'Join waitlist': 'ç«‹å³é¢„çº¦',
'One integrated system, fewer compromises.': 'ä¸€å¥—é›†æˆç³»ç»Ÿï¼Œå‡å°‘åŠŸèƒ½å–èˆã€‚',
'Typical cooling pad': 'å…¸åž‹æ¸©æŽ§åž«',
'Typical smart mattress': 'å…¸åž‹æ™ºèƒ½åºŠåž«',
'Typical sleep tracker': 'å…¸åž‹ç¡çœ ç›‘æµ‹å™¨',
'Automatic overnight adjustment': 'æ•´å¤œè‡ªåŠ¨è°ƒèŠ‚',
'Subscription for core use': 'æ ¸å¿ƒåŠŸèƒ½è®¢é˜…è´¹',
'What it does': 'åŠŸèƒ½ä½œç”¨',
'How it works': 'å®žçŽ°æ–¹å¼',
'Why it differs': 'ä¸åŒä¹‹å¤„',
'Dual-side climate': 'åŒä¾§ç‹¬ç«‹æ¸©æŽ§',
'Local intelligence and privacy': 'æœ¬åœ°æ™ºèƒ½ä¸Žéšç§',
'Quiet hub operation': 'é™éŸ³ä¸­æž¢è¿è¡Œ',
'Sleep companion and bedside controls': 'ç¡çœ ä¼´ä¾£ä¸ŽåºŠè¾¹æŽ§åˆ¶',
'Scheduled hygiene cycle': 'å®šæ—¶æ¸…æ´å¾ªçŽ¯',
'Comfort, wake, care, and system details': 'èˆ’é€‚ã€å”¤é†’ã€æŠ¤ç†ä¸Žç³»ç»Ÿç»†èŠ‚',
'Hardware comparison': 'ç¡¬ä»¶å¯¹æ¯”',
'Ordinary hub chip panel': 'æ™®é€šä¸­æž¢èŠ¯ç‰‡æ¿',
'HoneySleep hub chip panel': 'HoneySleep ä¸­æž¢èŠ¯ç‰‡æ¿',
'Processing architecture': 'å¤„ç†æž¶æž„',
'Thermal management': 'æ•£çƒ­ç®¡ç†',
'Connectivity': 'è¿žæŽ¥èƒ½åŠ›',
'Expansion support': 'æ‰©å±•æ”¯æŒ',
'Check compatibility and join': 'ç¡®è®¤å…¼å®¹æ€§å¹¶é¢„çº¦',
'No payment required. Pricing is shared before ordering.': 'æ— éœ€ä»˜æ¬¾ã€‚è´­ä¹°å‰ä¼šæ��ä¾›ä»·æ ¼ä¿¡æ�¯ã€‚',
'Your sleep setup': 'ä½ çš„ç¡çœ è®¾ç½®',
'Your timing': 'ä½ çš„è´­ä¹°è®¡åˆ’',
'California King': 'California King',
'Not sure': 'ä¸ç¡®å®š',
'Sleep temperature': 'ç¡çœ æ¸©åº¦',
'Different partner preferences': 'ä¼´ä¾£åå¥½ä¸åŒ',
'Too many bedroom devices': 'å§å®¤è®¾å¤‡å¤ªå¤š',
'Within 3 months': '3 ä¸ªæœˆå†…',
'3 to 6 months': '3 è‡³ 6 ä¸ªæœˆ',
'6 to 12 months': '6 è‡³ 12 ä¸ªæœˆ',
'Researching': 'æ­£åœ¨äº†è§£',
'Continue': 'ç»§ç»­',
'Back': 'è¿”å›ž',
'Join the private preview': 'åŠ å…¥æŠ¢å…ˆä½“éªŒ',
'Choose your primary sleep problem.': 'è¯·é€‰æ‹©ä¸»è¦ç¡çœ å›°æ‰°ã€‚',
'Choose a purchase timeframe.': 'è¯·é€‰æ‹©è®¡åˆ’è´­ä¹°æ—¶é—´ã€‚',
'Enter a valid email address.': 'è¯·è¾“å…¥æœ‰æ•ˆçš„ç”µå­é‚®ç®±åœ°å€ã€‚',
'You are on the list.': 'ä½ å·²åŠ å…¥åå•ã€‚',
```

Add a `PRODUCT_EVALUATOR_STRINGS` list to `localization.test.js` containing every new visible string and meaningful accessibility string from `product.html`: the evaluator intro and proof descriptions, all comparison headers/cells, the seven feature headings/intros/evidence labels/specs, hub captions and row labels, compatibility/setup copy, specification labels/values, assurance labels, seven FAQ questions/answers, form labels/options/errors, and the success message. For each item, add an exact source-to-Chinese entry in `ZH`. The test must run:

```js
for (const source of PRODUCT_EVALUATOR_STRINGS) {
  assert.notEqual(translateValue(source, 'zh-CN'), source, `missing Chinese translation for ${source}`);
}
```

Keep product names, size names, units, and enum values unchanged where they are proper nouns or technical tokens. Verify the full list in the browser at `?lang=zh-CN`, including live validation and success text generated by `product.js`.

- [ ] **Step 4: Replace obsolete Chinese heading selectors**

Remove CSS selectors for `#product-details-heading`, cinematic feature modifiers, and the removed hero composition. Add fixed breakpoint sizing for `html[lang="zh-CN"] #product-headline`, `#product-comparison-heading`, `#product-features-heading`, `#product-hub-heading`, and the waitlist heading. Keep `letter-spacing: 0` and use `text-wrap: balance` or `pretty` rather than forced `white-space: nowrap`.

- [ ] **Step 5: Run focused localization and product tests**

```powershell
node --test localization.test.js product.test.js
```

Expected: all localization and product tests pass.

- [ ] **Step 6: Commit localization**

```powershell
git add -- localization.js localization.test.js product.css
git diff --cached --check
git commit -m "feat: localize product evaluator"
```

### Task 8: Run integration, accessibility, and browser verification

**Files:**
- Modify if verification finds a defect: `product.html`, `product.css`, `product.js`, `product-explorer.js`, `product.test.js`, `localization.js`, `localization.test.js`, `waitlist-core.js`, `waitlist.test.js`
- Create: `output/playwright/product-evaluator-desktop.png`
- Create: `output/playwright/product-evaluator-mobile.png`
- Create: `output/playwright/product-evaluator-zh-mobile.png`
- Create: `output/playwright/product-evaluator-reduced-motion.png`

- [ ] **Step 1: Run the focused suite**

```powershell
node --test product.test.js waitlist.test.js localization.test.js navigation.test.js
```

Expected: exit code 0 and zero failures.

- [ ] **Step 2: Run the complete repository suite**

```powershell
npm test
```

Expected: exit code 0 and zero failures. Fix only regressions caused by this redesign; preserve unrelated user-owned changes.

- [ ] **Step 3: Start the preview server**

Use a free port, for example:

```powershell
$env:PORT = '3001'
node server.js
```

Expected: `HoneySleep running on port 3001`. Keep the process running for the remaining browser checks.

- [ ] **Step 4: Verify desktop behavior at 1440 x 1000**

Use the Playwright testing workflow to open `http://localhost:3001/product.html` and confirm:

- the existing explorer is the first product experience;
- all five hotspots zoom, update the overlay, toggle off, and restore on Escape;
- local navigation highlights Overview, Compare, Features, Hub, Specs, FAQ, and Join waitlist at the correct scroll positions;
- the feature index remains sticky only inside the feature section;
- all seven feature groups remain in document order;
- comparison categories and HoneySleep values are readable;
- hub image slots are equal and contain no invented specifications;
- there are no console errors or remote image requests.

Save `output/playwright/product-evaluator-desktop.png`.

- [ ] **Step 5: Verify mobile behavior at 390 x 844**

Confirm:

- `document.documentElement.scrollWidth === window.innerWidth`;
- no heading, hotspot label, table value, form control, support button, or sticky CTA overlaps another element;
- the category comparison reads as vertical capability blocks;
- the feature index scrolls horizontally without shifting the page;
- the mobile CTA remains visible but does not cover focused form fields;
- Step 1 validates mattress size and sleep problem inline;
- Continue moves to Step 2 and Back preserves both selections;
- Step 2 validates timing and email inline;
- a failed request preserves all answers and exposes a retryable error.

Save `output/playwright/product-evaluator-mobile.png`.

- [ ] **Step 6: Verify Chinese mobile layout**

Open `http://localhost:3001/product.html?lang=zh-CN` at 390 x 844. Confirm every new heading, table label, feature label, FAQ question, form label, error, button, and success state is translated and fits without clipping. Save `output/playwright/product-evaluator-zh-mobile.png`.

- [ ] **Step 7: Verify reduced motion and JavaScript fallback**

With reduced motion enabled, confirm every `[data-reveal]` item is visible without cinematic holds or animated transforms. Disable JavaScript and confirm the explorer overview image, all seven feature sections, comparisons, specifications, FAQ, and both form fieldsets remain readable in document order. Save `output/playwright/product-evaluator-reduced-motion.png` for the reduced-motion state.

- [ ] **Step 8: Verify analytics payloads contain no PII**

Attach a listener before interactions:

```js
window.__productEvents = [];
window.addEventListener('honeysleep:product', (event) => window.__productEvents.push(event.detail));
```

Exercise one hotspot, feature link, comparison reach, hub reach, CTA, validation error, and successful mocked form submission. Inspect `window.__productEvents` and confirm no object includes an email address or a free-form response.

- [ ] **Step 9: Run final static checks**

```powershell
git diff --check
rg -n "picsum\.photos|data-cinematic|product-cinematic|ScrollTrigger|gsap|href=\"#\"" product.html product.css product.js product.test.js package.json
```

Expected: `git diff --check` exits 0 and `rg` returns no matches.

- [ ] **Step 10: Commit verification fixes and evidence**

Review all diffs first. Stage only files changed by verification and the four product screenshots:

```powershell
git add -- product.html product.css product.js product-explorer.js product.test.js localization.js localization.test.js waitlist-core.js waitlist.test.js output/playwright/product-evaluator-desktop.png output/playwright/product-evaluator-mobile.png output/playwright/product-evaluator-zh-mobile.png output/playwright/product-evaluator-reduced-motion.png
git diff --cached --check
git commit -m "test: verify product evaluator journey"
```

If verification requires no source changes, omit already-clean source files from `git add` and commit only new evidence that is intended to remain in the repository.
