# Landing Product Console Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the landing page's two repetitive feature sections with one accessible, responsive interactive product console that pairs five approved claims with five existing images.

**Architecture:** `index.html` owns complete semantic content and a readable no-JavaScript fallback. A focused `landing-product-console.js` module progressively enhances the section into tabs, while `landing.css` owns all layout, image layering, responsive, focus, fallback, and reduced-motion states. Node tests validate structure and exercise the controller through lightweight DOM doubles without adding a browser-DOM dependency.

**Tech Stack:** Static HTML, CSS, plain browser JavaScript, Node.js `node:test`, existing Express preview server.

---

## File map

- Modify `index.html`: remove `.landing-proof` and `.engineering`, insert the complete `.product-console`, move `id="product"`, and load the controller.
- Modify `landing.css`: remove obsolete section styles and add product-console desktop, tablet, mobile, failure, focus, and reduced-motion styles. Preserve the existing uncommitted top-ribbon height and padding changes.
- Create `landing-product-console.js`: progressive enhancement, selection state, keyboard navigation, and visual fallback.
- Create `landing-product-console.test.js`: controller tests using small DOM doubles.
- Modify `landing.test.js`: static structure, copy, asset, responsive, and accessibility assertions.

## Task 1: Lock the new HTML and CSS contract with failing tests

**Files:**
- Modify: `landing.test.js`

- [ ] **Step 1: Add a reusable section helper**

Add this helper after `getEvidenceSection`:

```js
function getSectionWithClass(document, className) {
  const section = [...document.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/gi)]
    .find((match) => hasClass(match[0].match(/^<section\b[^>]*>/i)[0], className));

  assert.ok(section, `Expected index.html to include a <section> with the ${className} class.`);
  return section[0];
}
```

- [ ] **Step 2: Add the product-console structure test**

Insert this test after the hero test:

```js
test('landing page consolidates product proof into one interactive console', () => {
  const consoleHtml = getSectionWithClass(html, 'product-console');
  const nightStoryHtml = getSectionWithClass(html, 'night-story');
  const tabs = elementsWithClass(consoleHtml, 'product-console__tab');
  const panels = elementsWithClass(consoleHtml, 'product-console__panel');
  const proofItems = elementsWithClass(consoleHtml, 'product-console__proof-item');

  assert.equal(tabs.length, 5);
  assert.equal(panels.length, 5);
  assert.equal(proofItems.length, 4);
  assert.match(consoleHtml.match(/^<section\b[^>]*>/i)[0], /\bid="product"/);
  assert.doesNotMatch(nightStoryHtml.match(/^<section\b[^>]*>/i)[0], /\bid="product"/);
  assert.doesNotMatch(html, /class="landing-proof(?:\s|\")/);
  assert.doesNotMatch(html, /class="engineering(?:\s|\")/);
  assert.match(html, /<script src="\.\/landing-product-console\.js" defer><\/script>/);
});
```

- [ ] **Step 3: Add approved-copy, asset, and ARIA tests**

```js
test('product console uses approved copy, imagery, and tab relationships', () => {
  const consoleHtml = getSectionWithClass(html, 'product-console');
  const controls = [...consoleHtml.matchAll(/<button\b[^>]*class="[^"]*product-console__tab[^"]*"[^>]*>/g)];

  assert.match(consoleHtml, /Quiet intelligence, built in\./);
  assert.match(consoleHtml, /Engineered for the whole night\./);
  assert.match(consoleHtml, /Two temperature zones adjust independently as the night changes\./);
  assert.match(consoleHtml, /Your side\. Their side\./);
  assert.match(consoleHtml, /No midnight corrections\./);
  assert.match(consoleHtml, /Sound, minus the earbuds\./);
  assert.match(consoleHtml, /Less phone by the bed\./);
  assert.match(consoleHtml, /Your sleep stays in the room\./);

  for (const image of ['feature-temp.jpg', 'product-front.jpg', 'feature-sound.jpg', 'feature-companion.jpg', 'feature-privacy.jpg']) {
    assert.match(consoleHtml, new RegExp(`src="\\.\\/images\\/${image.replace('.', '\\.')}`));
  }

  assert.equal(controls.length, 5);
  controls.forEach((control) => {
    assert.match(control[0], /role="tab"/);
    assert.match(control[0], /aria-controls="product-console-panel-[1-5]"/);
    assert.match(control[0], /aria-selected="(?:true|false)"/);
  });
});
```

- [ ] **Step 4: Replace the obsolete engineering alignment test with the new CSS contract**

Remove `engineering image and copy columns share the same vertical edges` and add:

```js
test('product console stylesheet covers desktop, responsive, focus, and reduced motion states', () => {
  assert.match(css, /\.product-console__stage\s*{[^}]*grid-template-columns:\s*minmax\(0,\s*1\.7fr\) minmax\(280px,\s*0\.72fr\);/s);
  assert.match(css, /\.product-console__tab:focus-visible/);
  assert.match(css, /@media \(max-width: 1040px\)[\s\S]*?\.product-console__stage\s*{[^}]*grid-template-columns:\s*1fr;/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.product-console__proof\s*{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\);/s);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.product-console__image/s);
});
```

- [ ] **Step 5: Run the landing tests and confirm the new assertions fail**

Run:

```powershell
node --test landing.test.js
```

Expected: FAIL because `.product-console` and `landing-product-console.js` do not exist yet.

## Task 2: Replace the two sections with semantic product-console HTML

**Files:**
- Modify: `index.html`

- [ ] **Step 1: Replace `.landing-proof` with the complete product console**

Replace the existing `.landing-proof` block with:

```html
<section class="product-console reveal-on-scroll" id="product" aria-labelledby="product-console-heading" data-product-console>
  <div class="landing-shell">
    <header class="product-console__header">
      <div>
        <p class="product-console__eyebrow">Quiet intelligence, built in.</p>
        <h2 id="product-console-heading">Engineered for the whole night.</h2>
      </div>
      <p class="product-console__intro">Two temperature zones adjust independently as the night changes. Sound, bedside controls, and local processing stay close and out of the way.</p>
    </header>

    <div class="product-console__stage">
      <div class="product-console__media" aria-live="off">
        <figure class="product-console__image is-active" data-product-console-image="0" aria-hidden="false">
          <img src="./images/feature-temp.jpg" alt="Two sleepers resting with independent cool and warm temperature zones" decoding="async" />
        </figure>
        <figure class="product-console__image" data-product-console-image="1" aria-hidden="true">
          <img src="./images/product-front.jpg" alt="HoneySleep cover adjusting both sides of a bed through the night" loading="lazy" decoding="async" />
        </figure>
        <figure class="product-console__image" data-product-console-image="2" aria-hidden="true">
          <img src="./images/feature-sound.jpg" alt="Sleeper resting while audio plays through the HoneySleep cover" loading="lazy" decoding="async" />
        </figure>
        <figure class="product-console__image" data-product-console-image="3" aria-hidden="true">
          <img src="./images/feature-companion.jpg" alt="Sleeper using the HoneySleep bedside companion" loading="lazy" decoding="async" />
        </figure>
        <figure class="product-console__image" data-product-console-image="4" aria-hidden="true">
          <img src="./images/feature-privacy.jpg" alt="HoneySleep local processing hub shown with its internal processor" loading="lazy" decoding="async" />
        </figure>
        <div class="product-console__temperature-key" aria-hidden="true">
          <span class="product-console__temperature-dot"></span>
          Independent comfort, all night
        </div>
      </div>

      <div class="product-console__controls">
        <div class="product-console__tablist" role="tablist" aria-label="Explore HoneySleep features">
          <button class="product-console__tab is-active" type="button" role="tab" id="product-console-tab-1" aria-controls="product-console-panel-1" aria-selected="true" tabindex="0" data-product-console-tab="0"><span>01</span>Your side. Their side.</button>
          <button class="product-console__tab" type="button" role="tab" id="product-console-tab-2" aria-controls="product-console-panel-2" aria-selected="false" tabindex="-1" data-product-console-tab="1"><span>02</span>No midnight corrections.</button>
          <button class="product-console__tab" type="button" role="tab" id="product-console-tab-3" aria-controls="product-console-panel-3" aria-selected="false" tabindex="-1" data-product-console-tab="2"><span>03</span>Sound, minus the earbuds.</button>
          <button class="product-console__tab" type="button" role="tab" id="product-console-tab-4" aria-controls="product-console-panel-4" aria-selected="false" tabindex="-1" data-product-console-tab="3"><span>04</span>Less phone by the bed.</button>
          <button class="product-console__tab" type="button" role="tab" id="product-console-tab-5" aria-controls="product-console-panel-5" aria-selected="false" tabindex="-1" data-product-console-tab="4"><span>05</span>Your sleep stays in the room.</button>
        </div>

        <div class="product-console__panels">
          <article class="product-console__panel is-active" id="product-console-panel-1" role="tabpanel" aria-labelledby="product-console-tab-1" data-product-console-panel="0"><h3>Your side. Their side.</h3><p>Cool on the left. Warm on the right. Each side adjusts on its own as the night changes.</p></article>
          <article class="product-console__panel" id="product-console-panel-2" role="tabpanel" aria-labelledby="product-console-tab-2" data-product-console-panel="1"><h3>No midnight corrections.</h3><p>Body temperature shifts while you sleep. HoneySleep makes small changes before you need to.</p></article>
          <article class="product-console__panel" id="product-console-panel-3" role="tabpanel" aria-labelledby="product-console-tab-3" data-product-console-panel="2"><h3>Sound, minus the earbuds.</h3><p>Play white noise or calming audio through the cover. Nothing in your ears. Nothing else to charge.</p></article>
          <article class="product-console__panel" id="product-console-panel-4" role="tabpanel" aria-labelledby="product-console-tab-4" data-product-console-panel="3"><h3>Less phone by the bed.</h3><p>Set the night, dim the light, and see your morning summary on the bedside companion.</p></article>
          <article class="product-console__panel" id="product-console-panel-5" role="tabpanel" aria-labelledby="product-console-tab-5" data-product-console-panel="4"><h3>Your sleep stays in the room.</h3><p>Core processing runs on the local hub, not on a remote server.</p></article>
        </div>
      </div>
    </div>

    <dl class="product-console__proof" aria-label="HoneySleep product details">
      <div class="product-console__proof-item"><dt>Quiet by design</dt><dd>Built for bedroom use.</dd></div>
      <div class="product-console__proof-item"><dt>No monthly plan</dt><dd>Core features stay useful.</dd></div>
      <div class="product-console__proof-item"><dt>Your mattress stays</dt><dd>A smart cover, not a replacement bed.</dd></div>
      <div class="product-console__proof-item"><dt>Easy-care cover</dt><dd>Detachable, washable, with a heat-assisted refresh cycle.</dd></div>
    </dl>
  </div>
</section>
```

- [ ] **Step 2: Remove the old engineering section**

Delete the complete `<section class="engineering ...">` block. Do not remove or alter the following `.audiences` section.

- [ ] **Step 3: Move the product anchor and load the controller**

Change the night story opening tag from:

```html
<section class="night-story" id="product" aria-labelledby="night-story-heading">
```

to:

```html
<section class="night-story" aria-labelledby="night-story-heading">
```

Add this deferred script after `top-ribbon.js` in the document head:

```html
<script src="./landing-product-console.js" defer></script>
```

- [ ] **Step 4: Run the landing tests**

Run:

```powershell
node --test landing.test.js
```

Expected: HTML structure, copy, asset, and ARIA assertions PASS; CSS contract still FAILS.

## Task 3: Build and test the progressive-enhancement controller

**Files:**
- Create: `landing-product-console.js`
- Create: `landing-product-console.test.js`

- [ ] **Step 1: Write controller tests with lightweight DOM doubles**

Create `landing-product-console.test.js`:

```js
const test = require('node:test');
const assert = require('node:assert/strict');
const { createProductConsole, getNextTabIndex } = require('./landing-product-console.js');

function classList(initial = []) {
  const values = new Set(initial);
  return {
    add: (...names) => names.forEach((name) => values.add(name)),
    remove: (...names) => names.forEach((name) => values.delete(name)),
    toggle: (name, force) => force ? values.add(name) : values.delete(name),
    contains: (name) => values.has(name),
  };
}

function element() {
  const attributes = new Map();
  const listeners = new Map();
  return {
    classList: classList(),
    hidden: false,
    tabIndex: 0,
    focused: false,
    setAttribute: (name, value) => attributes.set(name, String(value)),
    getAttribute: (name) => attributes.get(name) ?? null,
    addEventListener: (type, handler) => listeners.set(type, handler),
    dispatch(type, event = {}) { listeners.get(type)?.({ preventDefault() {}, key: '', ...event }); },
    focus() { this.focused = true; },
    querySelector() { return null; },
  };
}

function fixture() {
  const tabs = Array.from({ length: 5 }, element);
  const panels = Array.from({ length: 5 }, element);
  const images = Array.from({ length: 5 }, element);
  const root = element();
  root.querySelectorAll = (selector) => ({
    '[data-product-console-tab]': tabs,
    '[data-product-console-panel]': panels,
    '[data-product-console-image]': images,
  })[selector] ?? [];
  return { root, tabs, panels, images };
}

test('getNextTabIndex supports arrows, Home, and End', () => {
  assert.equal(getNextTabIndex('ArrowRight', 4, 5), 0);
  assert.equal(getNextTabIndex('ArrowLeft', 0, 5), 4);
  assert.equal(getNextTabIndex('Home', 3, 5), 0);
  assert.equal(getNextTabIndex('End', 1, 5), 4);
  assert.equal(getNextTabIndex('Enter', 2, 5), 2);
});

test('clicking a tab updates tabs, panels, and images', () => {
  const { root, tabs, panels, images } = fixture();
  const controller = createProductConsole(root);

  assert.ok(controller);
  tabs[2].dispatch('click');
  assert.equal(tabs[2].getAttribute('aria-selected'), 'true');
  assert.equal(tabs[0].getAttribute('aria-selected'), 'false');
  assert.equal(panels[2].hidden, false);
  assert.equal(panels[0].hidden, true);
  assert.equal(images[2].getAttribute('aria-hidden'), 'false');
  assert.equal(images[0].getAttribute('aria-hidden'), 'true');
});

test('arrow navigation selects and focuses the next tab', () => {
  const { root, tabs } = fixture();
  createProductConsole(root);
  tabs[0].dispatch('keydown', { key: 'ArrowRight' });
  assert.equal(tabs[1].getAttribute('aria-selected'), 'true');
  assert.equal(tabs[1].focused, true);
});

test('missing roots fail safely', () => {
  assert.equal(createProductConsole(null), null);
});
```

- [ ] **Step 2: Run the controller tests and verify they fail**

Run:

```powershell
node --test landing-product-console.test.js
```

Expected: FAIL because `landing-product-console.js` does not exist.

- [ ] **Step 3: Implement the controller**

Create `landing-product-console.js`:

```js
(function productConsoleModule(globalObject, factory) {
  const api = factory();

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }

  if (!globalObject?.document) return;

  const init = () => {
    globalObject.document
      .querySelectorAll('[data-product-console]')
      .forEach((root) => api.createProductConsole(root));
  };

  if (globalObject.document.readyState === 'loading') {
    globalObject.document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})(typeof window === 'undefined' ? undefined : window, function createApi() {
  function getNextTabIndex(key, currentIndex, total) {
    if (!total) return currentIndex;
    if (key === 'ArrowRight') return (currentIndex + 1) % total;
    if (key === 'ArrowLeft') return (currentIndex - 1 + total) % total;
    if (key === 'Home') return 0;
    if (key === 'End') return total - 1;
    return currentIndex;
  }

  function createProductConsole(root) {
    if (!root?.querySelectorAll) return null;

    const tabs = [...root.querySelectorAll('[data-product-console-tab]')];
    const panels = [...root.querySelectorAll('[data-product-console-panel]')];
    const images = [...root.querySelectorAll('[data-product-console-image]')];

    if (!tabs.length || tabs.length !== panels.length || tabs.length !== images.length) return null;

    let selectedIndex = 0;
    const failedImages = new Set();

    function select(nextIndex, options = {}) {
      if (nextIndex < 0 || nextIndex >= tabs.length) return;
      selectedIndex = nextIndex;
      const visualIndex = failedImages.has(nextIndex) ? 0 : nextIndex;

      tabs.forEach((tab, index) => {
        const active = index === nextIndex;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
      });

      panels.forEach((panel, index) => {
        const active = index === nextIndex;
        panel.classList.toggle('is-active', active);
        panel.hidden = !active;
      });

      images.forEach((image, index) => {
        const active = index === visualIndex;
        image.classList.toggle('is-active', active);
        image.setAttribute('aria-hidden', String(!active));
      });

      if (options.focus) tabs[nextIndex].focus();
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(index));
      tab.addEventListener('keydown', (event) => {
        const nextIndex = getNextTabIndex(event.key, index, tabs.length);
        if (nextIndex === index && !['Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        select(nextIndex, { focus: true });
      });
    });

    images.forEach((image, index) => {
      const media = image.querySelector?.('img');
      media?.addEventListener('error', () => {
        failedImages.add(index);
        image.classList.add('is-image-failed');
        if (selectedIndex === index) select(selectedIndex);
      });
    });

    root.classList.add('is-enhanced');
    select(0);
    return { select, get selectedIndex() { return selectedIndex; } };
  }

  return { createProductConsole, getNextTabIndex };
});
```

- [ ] **Step 4: Run controller and landing tests**

Run:

```powershell
node --test landing-product-console.test.js landing.test.js
```

Expected: controller tests PASS; landing CSS contract remains the only expected failure.

## Task 4: Replace obsolete styles with the product-console system

**Files:**
- Modify: `landing.css`
- Modify: `landing.test.js` only if an assertion needs exact formatting alignment, not weaker coverage.

- [ ] **Step 1: Remove obsolete section-specific CSS**

Remove the base rules for:

```css
.landing-proof
.landing-proof__layout
.landing-proof__visual
.landing-proof__cover
.landing-proof__hub
.landing-proof__copy
.landing-proof__intro
.landing-proof__list
.engineering
.engineering__layout
.engineering__visuals
.engineering__visual
.engineering__visual-strip
.engineering__copy
.engineering__features
```

Remove their breakpoint-specific rules at 1040, 760, and 480 pixels. Preserve the unrelated existing top-ribbon changes in the working tree.

- [ ] **Step 2: Add the complete base product-console styles before `.night-story`**

```css
/* Interactive product console */
.product-console {
  padding: clamp(108px, 11vw, 160px) 0 clamp(112px, 12vw, 174px);
  background:
    radial-gradient(circle at 82% 18%, rgba(38, 66, 96, 0.22), transparent 28%),
    radial-gradient(circle at 12% 68%, rgba(104, 57, 30, 0.14), transparent 28%),
    var(--landing-bg);
}

.product-console__header {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(300px, 0.52fr);
  align-items: end;
  gap: clamp(48px, 7vw, 112px);
  margin-bottom: clamp(42px, 5vw, 68px);
}

.product-console__eyebrow {
  margin-bottom: 18px;
  color: var(--landing-faint);
  font-family: "JetBrains Mono", monospace;
  font-size: 0.72rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.product-console__header h2 {
  max-width: 760px;
  font-size: clamp(2.9rem, 5.8vw, 5.5rem);
  font-weight: 500;
  line-height: 0.96;
  letter-spacing: -0.058em;
}

.product-console__intro {
  max-width: 42ch;
  color: var(--landing-muted);
  font-size: 1.04rem;
  line-height: 1.65;
}

.product-console__stage {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(280px, 0.72fr);
  min-height: 520px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: calc(var(--landing-radius) + 4px);
  background: rgba(14, 17, 22, 0.96);
  box-shadow: 0 36px 100px rgba(0, 0, 0, 0.32);
}

.product-console__media {
  position: relative;
  min-width: 0;
  min-height: 520px;
  overflow: hidden;
  background: #0b0d11;
}

.product-console__image {
  position: absolute;
  inset: 0;
  margin: 0;
  opacity: 0;
  transform: scale(1.025);
  transition: opacity 480ms var(--landing-ease), transform 700ms var(--landing-ease);
}

.product-console__image.is-active { opacity: 1; transform: scale(1); z-index: 1; }
.product-console__image.is-image-failed { visibility: hidden; }

.product-console__image img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  filter: brightness(0.77) saturate(0.88) contrast(1.03);
}

.product-console__image::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent 58%, rgba(8, 10, 14, 0.64));
  pointer-events: none;
}

.product-console__temperature-key {
  position: absolute;
  z-index: 3;
  left: clamp(18px, 3vw, 36px);
  bottom: clamp(18px, 3vw, 34px);
  display: inline-flex;
  align-items: center;
  min-height: 38px;
  padding: 8px 13px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 999px;
  background: rgba(8, 10, 14, 0.62);
  color: rgba(245, 246, 248, 0.82);
  font-size: 0.76rem;
  backdrop-filter: blur(12px);
}

.product-console__temperature-dot {
  width: 7px;
  height: 7px;
  margin-right: 27px;
  border-radius: 50%;
  background: #55a9ff;
  box-shadow: 18px 0 0 #ff9a4d;
}

.product-console__controls {
  display: flex;
  min-width: 0;
  padding: clamp(24px, 3vw, 42px);
  flex-direction: column;
  justify-content: center;
}

.product-console__tablist { border-bottom: 1px solid var(--landing-line); }

.product-console__tab {
  position: relative;
  display: grid;
  width: 100%;
  min-height: 54px;
  grid-template-columns: 34px 1fr;
  align-items: center;
  padding: 14px 2px;
  border: 0;
  border-top: 1px solid var(--landing-line);
  background: transparent;
  color: var(--landing-faint);
  font: inherit;
  font-size: 0.9rem;
  text-align: left;
  cursor: pointer;
  transition: color 220ms ease;
}

.product-console__tab::after {
  content: "";
  position: absolute;
  left: 0;
  right: 100%;
  bottom: -1px;
  height: 1px;
  background: linear-gradient(90deg, #55a9ff, #ff9a4d);
  transition: right 360ms var(--landing-ease);
}

.product-console__tab span {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.65rem;
  color: rgba(255, 255, 255, 0.34);
}

.product-console__tab:hover,
.product-console__tab.is-active { color: var(--landing-text); }
.product-console__tab.is-active::after { right: 0; }
.product-console__tab:focus-visible { outline: 2px solid rgba(111, 180, 255, 0.9); outline-offset: 4px; border-radius: 3px; }

.product-console__panels { min-height: 124px; padding-top: 26px; }
.product-console__panel { margin: 0; }
.product-console__panel[hidden] { display: none; }
.product-console__panel h3 { font-size: 1.15rem; font-weight: 600; letter-spacing: -0.025em; }
.product-console__panel p { max-width: 38ch; margin-top: 9px; color: var(--landing-muted); font-size: 0.9rem; line-height: 1.55; }

.product-console__proof {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 22px 0 0;
  border-top: 1px solid var(--landing-line);
  border-bottom: 1px solid var(--landing-line);
}

.product-console__proof-item { padding: 20px clamp(16px, 2.2vw, 28px) 21px 0; }
.product-console__proof-item + .product-console__proof-item { padding-left: clamp(16px, 2.2vw, 28px); border-left: 1px solid var(--landing-line); }
.product-console__proof dt { color: var(--landing-text); font-size: 0.94rem; font-weight: 600; letter-spacing: -0.018em; }
.product-console__proof dd { margin-top: 6px; color: var(--landing-faint); font-size: 0.78rem; line-height: 1.45; }

.product-console:not(.is-enhanced) .product-console__stage { grid-template-columns: minmax(0, 1.4fr) minmax(300px, 0.8fr); }
.product-console:not(.is-enhanced) .product-console__tab { cursor: default; }
.product-console:not(.is-enhanced) .product-console__panel[hidden] { display: block; }
.product-console:not(.is-enhanced) .product-console__panel { padding: 13px 0; border-top: 1px solid var(--landing-line); }
.product-console:not(.is-enhanced) .product-console__panels { min-height: 0; }
```

- [ ] **Step 3: Add responsive product-console rules**

Inside `@media (max-width: 1040px)` add:

```css
.product-console__header { grid-template-columns: 1fr; gap: 24px; }
.product-console__intro { max-width: 620px; }
.product-console__stage { grid-template-columns: 1fr; }
.product-console__media { min-height: clamp(420px, 60vw, 620px); }
.product-console__controls { padding: 28px; }
.product-console__tablist { display: flex; gap: 10px; overflow-x: auto; border-bottom: 0; scrollbar-width: thin; }
.product-console__tab { min-width: 190px; border: 1px solid var(--landing-line); border-radius: 10px; padding: 14px; }
.product-console__tab::after { left: 14px; right: calc(100% - 14px); bottom: -1px; }
.product-console__tab.is-active::after { right: 14px; }
.product-console__panels { min-height: 96px; padding-top: 20px; }
.product-console:not(.is-enhanced) .product-console__stage { grid-template-columns: 1fr; }
```

Inside `@media (max-width: 760px)` add:

```css
.product-console { padding: 96px 0 104px; }
.product-console__header { margin-bottom: 38px; }
.product-console__header h2 { font-size: clamp(2.6rem, 12vw, 4rem); }
.product-console__stage { min-height: 0; border-radius: var(--landing-radius); }
.product-console__media { min-height: 390px; }
.product-console__image::after { background: linear-gradient(0deg, rgba(8, 10, 14, 0.48), transparent 45%); }
.product-console__controls { padding: 22px 18px 24px; }
.product-console__tab { min-width: 174px; min-height: 58px; grid-template-columns: 30px 1fr; font-size: 0.84rem; }
.product-console__proof { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.product-console__proof-item { padding: 18px 14px 19px 0; }
.product-console__proof-item + .product-console__proof-item { padding-left: 14px; }
.product-console__proof-item:nth-child(3) { padding-left: 0; border-left: 0; border-top: 1px solid var(--landing-line); }
.product-console__proof-item:nth-child(4) { border-top: 1px solid var(--landing-line); }
```

Inside `@media (max-width: 480px)` add:

```css
.product-console__media { min-height: 330px; }
.product-console__temperature-key { left: 14px; right: 14px; bottom: 14px; width: fit-content; }
.product-console__proof dt { font-size: 0.88rem; }
.product-console__proof dd { font-size: 0.74rem; }
```

Inside `@media (prefers-reduced-motion: reduce)` add:

```css
.product-console__image,
.product-console__tab,
.product-console__tab::after {
  transition: none;
}

.product-console__image { transform: none; }
```

- [ ] **Step 4: Run focused tests**

Run:

```powershell
node --test landing.test.js landing-product-console.test.js
```

Expected: PASS.

## Task 5: Full verification and safe handoff

**Files:**
- Verify: `index.html`
- Verify: `landing.css`
- Verify: `landing-product-console.js`
- Verify: `landing.test.js`
- Verify: `landing-product-console.test.js`

- [ ] **Step 1: Run the complete test suite**

Run:

```powershell
npm test
```

Expected: all tests PASS.

- [ ] **Step 2: Start the local preview**

Run:

```powershell
npm start
```

Expected: Express preview server starts without syntax or route errors.

- [ ] **Step 3: Verify desktop and mobile visuals**

At desktop width near 1440 pixels, verify:

- The console image occupies roughly 70 percent of the stage.
- The active tab, panel, and image agree.
- All five controls can be selected.
- The stage height remains stable.
- The proof rail uses one continuous editorial treatment.
- The combined product section is materially shorter than the removed sections.

At mobile width near 390 pixels, verify:

- The active image remains wide rather than becoming a tall portrait crop.
- Tabs scroll horizontally.
- The proof rail is two columns.
- No horizontal page overflow exists outside the intended tab scroller.
- Touch targets remain at least 44 pixels.

- [ ] **Step 4: Verify interaction fallbacks**

- Use keyboard Tab, ArrowLeft, ArrowRight, Home, and End.
- Emulate reduced motion and confirm transitions are disabled.
- Disable JavaScript and confirm the default image plus all five descriptions remain readable.
- Temporarily block one secondary image request and confirm copy still changes while the default image remains visible.

- [ ] **Step 5: Confirm unrelated working-tree changes are preserved**

Run:

```powershell
git diff -- landing.css
git status --short
```

Expected: the pre-existing top-ribbon changes remain present alongside the product-console changes. Do not stage or commit unrelated `product.*`, `styles.css`, `.playwright-cli`, `.superpowers`, or `output` files.

- [ ] **Step 6: Commit only safely isolatable implementation files**

Stage `index.html`, `landing-product-console.js`, `landing-product-console.test.js`, and `landing.test.js`. Stage the product-console hunks from `landing.css` only if they can be isolated without including the pre-existing top-ribbon edits.

```powershell
git add -- index.html landing-product-console.js landing-product-console.test.js landing.test.js
git diff --cached --check
git commit -m "feat: add landing product console"
```

If the CSS hunks cannot be safely isolated, leave the implementation uncommitted and report that constraint rather than committing the user's unrelated top-ribbon changes.
