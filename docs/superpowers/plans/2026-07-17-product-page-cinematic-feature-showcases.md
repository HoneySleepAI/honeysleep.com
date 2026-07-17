# Product Page Cinematic Feature Showcases Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert product features 01, 03, and 04 into normal-scrolling, full-bleed viewport poster scenes while preserving all five chapters and the existing aligned editorial system.

**Architecture:** Keep the current semantic feature markup and vanilla CSS/JavaScript stack. Modifier classes select the three cinematic articles; product-specific CSS turns those articles into `100dvh` stages with absolute full-bleed media and shell-aligned copy. The existing `IntersectionObserver` reveal behavior supplies the entry motion, so `product.js` and shared `styles.css` remain unchanged.

**Tech Stack:** HTML5, CSS3, vanilla JavaScript, Node.js built-in test runner, in-app Browser.

---

## File map

- Modify `product.html`: add cinematic modifier classes to features 01, 03, and 04 only.
- Modify `product.css`: add desktop poster-stage styling, mobile viewport fallbacks, scrims, image settling, note placement, and reduced-motion overrides.
- Modify `product.test.js`: enforce selected chapter markup, viewport-stage CSS, responsive behavior, and reduced-motion behavior.
- Do not modify `product.js`, `styles.css`, image URLs, feature copy, or the backup checkpoint.

### Task 1: Select the three cinematic chapters

**Files:**
- Modify: `product.test.js:42-54`
- Modify: `product.html:160-246`
- Test: `product.test.js`

- [ ] **Step 1: Write the failing chapter-selection test**

Add this test immediately after `all five product feature chapters remain`:

```js
test('sensory benefits use exactly three cinematic feature chapters', () => {
  const features = html.match(/<article class="product-feature[^"]*"[\s\S]*?<\/article>/g) || [];
  const cinematic = features.filter((article) => /product-feature--cinematic(?:\s|")/.test(article));

  assert.equal(features.length, 5);
  assert.equal(cinematic.length, 3);
  assert.match(cinematic[0], /01 \/ 05[\s\S]*Two sides\. Two climates\./);
  assert.match(cinematic[1], /product-feature--cinematic-right[\s\S]*03 \/ 05[\s\S]*Below 30 dB/);
  assert.match(cinematic[2], /04 \/ 05[\s\S]*Sound lives in the cover\./);
  assert.doesNotMatch(cinematic.join('\n'), /02 \/ 05|05 \/ 05/);
});
```

- [ ] **Step 2: Run the focused test and confirm RED**

Run:

```powershell
node --test product.test.js
```

Expected: one failure in `sensory benefits use exactly three cinematic feature chapters`; actual cinematic count is `0` instead of `3`.

- [ ] **Step 3: Add the cinematic modifier classes**

Change the feature 01 opening tag to:

```html
<article class="product-feature product-feature--cinematic">
```

Keep feature 02 unchanged:

```html
<article class="product-feature product-feature--reverse">
```

Change the feature 03 opening tag to:

```html
<article class="product-feature product-feature--cinematic product-feature--cinematic-right">
```

Change the feature 04 opening tag to:

```html
<article class="product-feature product-feature--cinematic">
```

Keep feature 05 unchanged:

```html
<article class="product-feature">
```

- [ ] **Step 4: Run the focused test and confirm GREEN**

Run:

```powershell
node --test product.test.js
```

Expected: all product tests pass.

- [ ] **Step 5: Commit the chapter selection**

Stage only the files in this task:

```powershell
git add -- product.html product.test.js
git commit -m "feat: select cinematic product chapters"
```

### Task 2: Build the desktop full-bleed poster system

**Files:**
- Modify: `product.test.js` after the cinematic chapter-selection test
- Modify: `product.css:401-499`
- Modify: `product.css:946-955`
- Test: `product.test.js`

- [ ] **Step 1: Write the failing desktop CSS contract test**

Add:

```js
test('cinematic chapters use a full-bleed viewport poster system', () => {
  assert.match(css, /\.product-feature--cinematic\s*\{[\s\S]*?min-height:\s*100dvh;/);
  assert.match(css, /\.product-feature--cinematic \.product-feature__inner\s*\{[\s\S]*?width:\s*100%;[\s\S]*?grid-template-columns:\s*var\(--product-shell\);/);
  assert.match(css, /\.product-feature--cinematic \.product-feature__media\s*\{[\s\S]*?position:\s*absolute;[\s\S]*?inset:\s*0;/);
  assert.match(css, /\.product-feature--cinematic-right \.product-feature__copy\s*\{[\s\S]*?justify-self:\s*end;/);
  assert.match(css, /\.product-feature--cinematic \.product-feature__media\.is-visible img\s*\{[\s\S]*?transform:\s*scale\(1\);/);
});
```

- [ ] **Step 2: Run the focused test and confirm RED**

Run:

```powershell
node --test product.test.js
```

Expected: `cinematic chapters use a full-bleed viewport poster system` fails because the cinematic CSS selectors do not exist.

- [ ] **Step 3: Add the desktop cinematic CSS**

Insert the following after `.product-feature__proof` and before the Setup section:

```css
.product-feature--cinematic {
  position: relative;
  min-height: 100dvh;
  padding: 0;
  display: grid;
  overflow: hidden;
  isolation: isolate;
  background: #050707;
}

.product-feature--cinematic .product-feature__inner {
  position: relative;
  width: 100%;
  min-height: inherit;
  display: grid;
  grid-template-columns: var(--product-shell);
  justify-content: center;
  align-items: end;
  gap: 0;
}

.product-feature--cinematic .product-feature__media {
  position: absolute;
  inset: 0;
  z-index: 0;
  margin: 0;
  aspect-ratio: auto;
  border: 0;
  border-radius: 0;
  background: #050707;
  box-shadow: none;
}

.product-feature--cinematic .product-feature__media::before,
.product-feature--cinematic .product-feature__media::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}

.product-feature--cinematic .product-feature__media::before {
  background: radial-gradient(circle at 50% 42%, transparent 34%, rgba(3, 5, 5, 0.54) 100%);
}

.product-feature--cinematic .product-feature__media::after {
  background:
    linear-gradient(90deg, rgba(4, 7, 7, 0.9) 0%, rgba(4, 7, 7, 0.57) 34%, transparent 70%),
    linear-gradient(0deg, rgba(4, 7, 7, 0.93) 0%, rgba(4, 7, 7, 0.28) 48%, transparent 72%);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.025);
}

.product-feature--cinematic-right .product-feature__media::after {
  background:
    linear-gradient(270deg, rgba(4, 7, 7, 0.9) 0%, rgba(4, 7, 7, 0.57) 34%, transparent 70%),
    linear-gradient(0deg, rgba(4, 7, 7, 0.93) 0%, rgba(4, 7, 7, 0.28) 48%, transparent 72%);
}

.product-feature--cinematic .product-feature__media img {
  transform: scale(1.035);
  transition: transform 800ms var(--ease-out);
}

.product-feature--cinematic .product-feature__media.is-visible img {
  transform: scale(1);
}

.product-feature--cinematic .product-feature__copy {
  grid-column: 1;
  grid-row: 1;
  z-index: 2;
  width: min(430px, 100%);
  margin-bottom: clamp(78px, 9vh, 124px);
  align-self: end;
  justify-self: start;
  color: var(--product-paper);
}

.product-feature--cinematic-right .product-feature__copy {
  justify-self: end;
}

.product-feature--cinematic .product-feature__copy h3 {
  max-width: 12ch;
  font-size: clamp(3rem, 5vw, 5.4rem);
}

.product-feature--cinematic .product-feature__copy > p:not(.product-feature__index, .product-feature__proof) {
  max-width: 55ch;
  color: rgba(244, 245, 241, 0.76);
}

.product-feature--cinematic .product-media-note {
  top: clamp(92px, 11vh, 126px);
  right: max(16px, calc((100vw - var(--product-shell)) / 2));
  bottom: auto;
  z-index: 2;
}

.product-feature--cinematic-right .product-media-note {
  right: auto;
  left: max(16px, calc((100vw - var(--product-shell)) / 2));
}

.product-page.is-reveal-ready .product-feature--cinematic .product-feature__media[data-reveal] {
  opacity: 1;
  transform: none;
  transition: none;
}
```

- [ ] **Step 4: Prevent the generic hover zoom from re-scaling settled scenes**

Inside the existing `@media (hover: hover)` block, immediately after `.product-feature__media:hover img`, add:

```css
.product-feature--cinematic .product-feature__media:hover img { transform: scale(1); }
```

- [ ] **Step 5: Run the focused test and confirm GREEN**

Run:

```powershell
node --test product.test.js
```

Expected: all product tests pass.

- [ ] **Step 6: Commit the desktop poster system**

```powershell
git add -- product.css product.test.js
git commit -m "feat: add full-bleed product showcases"
```

### Task 3: Add mobile and reduced-motion contracts

**Files:**
- Modify: `product.test.js` after the desktop cinematic CSS test
- Modify: `product.css:1098-1172`
- Modify: `product.css:1259-1277`
- Test: `product.test.js`

- [ ] **Step 1: Write the failing responsive and reduced-motion test**

Add:

```js
test('cinematic chapters keep mobile viewport and reduced-motion fallbacks', () => {
  assert.match(css, /@media \(max-width: 720px\)[\s\S]*?\.product-feature--cinematic\s*\{[\s\S]*?min-height:\s*100svh;/);
  assert.match(css, /@supports \(height: 100dvh\)[\s\S]*?\.product-feature--cinematic\s*\{[\s\S]*?min-height:\s*100dvh;/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.product-feature--cinematic \.product-feature__media img[\s\S]*?transform:\s*none\s*!important;/);
});
```

- [ ] **Step 2: Run the focused test and confirm RED**

Run:

```powershell
node --test product.test.js
```

Expected: `cinematic chapters keep mobile viewport and reduced-motion fallbacks` fails because the mobile and motion-specific rules are absent.

- [ ] **Step 3: Add mobile cinematic layout rules**

Inside the existing `@media (max-width: 720px)` block, after the general `.product-feature__copy h3` rule, add:

```css
.product-feature--cinematic {
  min-height: 100svh;
  padding: 0;
}

@supports (height: 100dvh) {
  .product-feature--cinematic {
    min-height: 100dvh;
  }
}

.product-feature--cinematic .product-feature__inner {
  min-height: inherit;
  grid-template-columns: var(--product-shell);
  gap: 0;
}

.product-feature--cinematic .product-feature__copy,
.product-feature--cinematic-right .product-feature__copy {
  width: 100%;
  max-width: none;
  margin-bottom: clamp(62px, 8svh, 84px);
  justify-self: stretch;
  padding-left: 24px;
}

.product-feature--cinematic .product-feature__copy h3 {
  max-width: 12ch;
  font-size: clamp(2.5rem, 12vw, 3.45rem);
}

.product-feature--cinematic .product-feature__media::after,
.product-feature--cinematic-right .product-feature__media::after {
  background: linear-gradient(
    0deg,
    rgba(4, 7, 7, 0.98) 0%,
    rgba(4, 7, 7, 0.82) 34%,
    rgba(4, 7, 7, 0.28) 68%,
    transparent 86%
  );
}

.product-feature--cinematic .product-media-note,
.product-feature--cinematic-right .product-media-note {
  top: 84px;
  right: 16px;
  left: auto;
}
```

- [ ] **Step 4: Add the cinematic reduced-motion override**

Inside `@media (prefers-reduced-motion: reduce)`, after the existing `[data-reveal]` rule, add:

```css
.product-feature--cinematic .product-feature__media img,
.product-feature--cinematic .product-feature__media.is-visible img {
  transform: none !important;
}
```

- [ ] **Step 5: Run the focused test and confirm GREEN**

Run:

```powershell
node --test product.test.js
```

Expected: all product tests pass.

- [ ] **Step 6: Commit responsive and reduced-motion behavior**

```powershell
git add -- product.css product.test.js
git commit -m "feat: make cinematic showcases responsive"
```

### Task 4: Run regression and browser verification

**Files:**
- Verify: `product.html`
- Verify: `product.css`
- Verify: `product.js`
- Verify: `product.test.js`
- Verify unchanged: `styles.css`

- [ ] **Step 1: Run syntax, focused, regression, and repository tests**

Run:

```powershell
node --check product.js
node --test product.test.js support.test.js landing.test.js
npm test
git diff --check -- product.html product.css product.js product.test.js
```

Expected:

- JavaScript syntax exits `0`.
- The combined Node run reports all product, support, and landing tests passing.
- `npm test` reports all support tests passing.
- `git diff --check` reports no whitespace errors.

- [ ] **Step 2: Verify the default desktop viewport in the in-app Browser**

Open or reload `http://localhost:4173/product.html`. Confirm:

- The feature section still contains five articles in the order 01 through 05.
- Features 01, 03, and 04 each occupy at least the viewport height.
- Features 02 and 05 remain editorial image-and-copy chapters.
- Feature 01 and 04 copy left edges match the ribbon left edge within one pixel.
- Feature 03 copy right edge matches the ribbon right edge within one pixel.
- Replacement notes sit in the upper corner opposite the copy.
- The three cinematic images settle once without introducing a scroll-linked or sticky sequence.
- All product images load and the console contains no warnings or errors.

Use one bounded page evaluation to capture the measurable checks:

```js
(() => {
  const ribbon = document.querySelector('.product-ribbon').getBoundingClientRect();
  const cinematic = [...document.querySelectorAll('.product-feature--cinematic')];
  const copies = cinematic.map((section) => section.querySelector('.product-feature__copy').getBoundingClientRect());
  return {
    featureCount: document.querySelectorAll('.product-feature').length,
    cinematicCount: cinematic.length,
    viewportHeight: innerHeight,
    sceneHeights: cinematic.map((section) => section.getBoundingClientRect().height),
    leftAlignment: [copies[0].left - ribbon.left, copies[2].left - ribbon.left],
    rightAlignment: copies[1].right - ribbon.right,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    loadedImages: [...document.images].filter((image) => image.complete && image.naturalWidth > 0).length,
    totalImages: document.images.length
  };
})()
```

Expected: `featureCount: 5`, `cinematicCount: 3`, every scene height is at least the viewport height, alignment differences are between `-1` and `1`, overflow is `0`, and loaded image count equals total image count.

- [ ] **Step 3: Verify 500-pixel and 390-pixel viewports**

At each width:

- Confirm all three cinematic sections remain at least one mobile viewport tall.
- Confirm all cinematic copy blocks share the ribbon gutter.
- Confirm headlines, proof text, and rendering notes remain visible.
- Confirm the mobile menu opens without covering or being clipped by a cinematic scene and closes on Escape.
- Confirm horizontal overflow is `0`.
- Capture screenshots of feature 01, feature 03, and feature 04 after reveal transitions settle.

- [ ] **Step 4: Restore the user-facing preview**

Reset the browser viewport override, navigate to `http://localhost:4173/product.html`, scroll to feature 01, and leave the product tab open as the deliverable view.

### Task 5: Review and final verification

**Files:**
- Review: `product.html`
- Review: `product.css`
- Review: `product.test.js`
- Verify: `backups/product-page-2026-07-17-before-vetting/`

- [ ] **Step 1: Review the focused diff against the approved spec**

Run:

```powershell
git diff -- product.html product.css product.test.js
git status --short
```

Confirm the diff changes only feature modifier classes, product-specific feature styles, and product tests. Do not revert or stage unrelated dirty files.

- [ ] **Step 2: Request an independent code review**

Ask the reviewer to compare the implementation with:

```text
docs/superpowers/specs/2026-07-17-product-page-cinematic-feature-showcases-design.md
```

The reviewer must inspect only `product.html`, `product.css`, and `product.test.js`, categorize Critical/Important/Minor findings, and avoid editing files.

- [ ] **Step 3: Resolve review findings with test-first fixes**

For each Critical or Important finding:

1. Add a focused failing assertion to `product.test.js`.
2. Run `node --test product.test.js` and confirm the expected failure.
3. Apply the smallest correction in `product.html` or `product.css`.
4. Run the focused test and the full regression command again.

Do not implement unrelated Minor suggestions.

- [ ] **Step 4: Run the final fresh verification**

Run:

```powershell
node --check product.js
node --test product.test.js support.test.js landing.test.js
npm test
git diff --check -- product.html product.css product.js product.test.js
Get-FileHash 'backups\product-page-2026-07-17-before-vetting\product.html','backups\product-page-2026-07-17-before-vetting\styles.css' -Algorithm SHA256
```

Expected: all checks exit `0`; all tests pass; backup hashes remain `5BF83567477F6296EF330D920CDB2DA3FE42957F5F8603311EB689C06F919860` for `product.html` and `00BD2F3CF2EF2365A0260D5B02141F3A2238B83D238C8D437EBDE57E2C5C86A3` for `styles.css`.

- [ ] **Step 5: Commit review fixes only when they exist**

If Step 3 changed files, run:

```powershell
git add -- product.html product.css product.test.js
git commit -m "fix: polish cinematic product showcases"
```

If Step 3 changed nothing, do not create an empty commit.

