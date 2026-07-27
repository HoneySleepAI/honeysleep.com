# Product Cinematic Mite Feature Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Standardize the cinematic showcase typography and turn feature `06 / 06` into a full-screen, locally rendered mite-removal chapter.

**Architecture:** Keep the existing vanilla HTML, CSS, and GSAP cinematic system. Add the mite chapter to the existing `.product-feature--cinematic` contract, use one scoped modifier for responsive image positioning, and strengthen the shared cinematic typography rules rather than adding per-chapter font overrides.

**Tech Stack:** HTML5, vanilla CSS, Node.js built-in test runner, GSAP 3.15.0

---

## File map

- `product.html`: feature chapter classes, local image markup, approved copy, and removal of the separate proof line.
- `product.css`: shared cinematic typography and alignment plus mite-specific responsive cropping.
- `product.test.js`: structural, asset, copy, and CSS regression coverage.
- `images/mite-free-v2.png`: supplied local cinematic rendering.

The working tree already contains unrelated user changes in the three product source files. Implementation must edit only the targeted sections and must not commit or overwrite unrelated changes.

### Task 1: Add failing regression coverage

**Files:**
- Modify: `product.test.js:60-73`
- Modify: `product.test.js:129-159`
- Modify: `product.test.js:175-226`

- [ ] **Step 1: Update the six-chapter copy assertion**

Replace the obsolete mite headline assertion:

```js
assert.match(html, /A scheduled hygiene cycle\./);
```

with:

```js
assert.match(html, /97% mite removal · Scheduled heat cycle/);
```

- [ ] **Step 2: Update the cinematic chapter contract**

Rename the test to `product showcase uses five cinematic feature chapters` and change the `06 / 06` modifier assertion to:

```js
assert.deepEqual(modifiers(byIndex.get('06 / 06')), ['product-feature--cinematic', 'product-feature--mite']);
assert.match(byIndex.get('06 / 06').content, /97% mite removal · Scheduled heat cycle/);
assert.match(byIndex.get('06 / 06').content, /A scheduled heat cycle removes bed mites from the cover automatically\./);
assert.doesNotMatch(byIndex.get('06 / 06').content, /product-feature__proof/);
```

- [ ] **Step 3: Add a local mite-rendering test**

Add after the dual-zone rendering test:

```js
test('mite-removal chapter uses the supplied local cinematic rendering', () => {
  assert.ok(fs.existsSync(path.join(root, 'images', 'mite-free-v2.png')));
  assert.match(html, /src="\.\/images\/mite-free-v2\.png"/);
  assert.match(html, /width="1536"/);
  assert.match(html, /height="1024"/);
  assert.match(html, /alt="Woman checking the HoneySleep cover after its scheduled mite-removal cycle"/);
  assert.match(html, /Scheduled mite-removal cycle rendering/);
  assert.doesNotMatch(html, /picsum\.photos\/seed\/mite-free-cover/);
});
```

- [ ] **Step 4: Add typography and crop assertions**

Inside `cinematic chapters use a full-bleed viewport poster system`, add:

```js
const heading = ruleBody('.product-feature--cinematic .product-feature__copy h3');
assert.match(heading, /max-width:\s*14ch;/);
assert.match(heading, /font-size:\s*clamp\(2\.8rem,\s*4\.4vw,\s*4\.7rem\);/);

const body = ruleBody('.product-feature--cinematic .product-feature__copy > p:not(.product-feature__index, .product-feature__proof)');
assert.match(body, /max-width:\s*48ch;/);
assert.match(body, /font-size:\s*clamp\(0\.98rem,\s*1vw,\s*1\.08rem\);/);

const labels = ruleBody(`.product-feature--cinematic .product-feature__index,
.product-feature--cinematic .product-feature__proof`);
assert.match(labels, /font-size:\s*0\.7rem;/);

const miteImage = ruleBody('.product-feature--mite .product-feature__media img');
assert.match(miteImage, /object-position:\s*center 48%;/);
```

Inside the mobile cinematic test, add:

```js
const mobileHeading = ruleBody(mobileCss, '.product-feature--cinematic .product-feature__copy h3');
assert.match(mobileHeading, /font-size:\s*clamp\(2\.3rem,\s*10\.5vw,\s*3\.15rem\);/);

const mobileMiteImage = ruleBody(mobileCss, '.product-feature--mite .product-feature__media img');
assert.match(mobileMiteImage, /object-position:\s*62% center;/);
```

- [ ] **Step 5: Run focused tests and verify the new expectations fail**

Run:

```powershell
node --test --test-name-pattern "six product|showcase|mite-removal|full-bleed|mobile viewport" product.test.js
```

Expected: the new mite asset, classes, copy, and CSS assertions fail because implementation has not been applied.

### Task 2: Replace the final placeholder chapter

**Files:**
- Create: `images/mite-free-v2.png`
- Modify: `product.html:258-278`

- [ ] **Step 1: Copy the supplied binary asset**

Run:

```powershell
Copy-Item -LiteralPath 'D:\HoneySleep\w7 official site building\rendering\mite_free_v2.png' -Destination '.\images\mite-free-v2.png'
```

Verify:

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath 'D:\HoneySleep\w7 official site building\rendering\mite_free_v2.png'
Get-FileHash -Algorithm SHA256 -LiteralPath '.\images\mite-free-v2.png'
```

Expected: both SHA-256 hashes are identical.

- [ ] **Step 2: Replace feature `06 / 06` markup**

Use this exact chapter structure:

```html
<article class="product-feature product-feature--cinematic product-feature--mite">
  <div class="product-shell product-feature__inner">
    <figure class="product-feature__media" data-reveal>
      <img
        src="./images/mite-free-v2.png"
        width="1536"
        height="1024"
        alt="Woman checking the HoneySleep cover after its scheduled mite-removal cycle"
        loading="lazy"
        decoding="async"
      />
      <figcaption class="product-media-note">Scheduled mite-removal cycle rendering</figcaption>
    </figure>
    <div class="product-feature__copy" data-reveal>
      <p class="product-feature__index">06 / 06</p>
      <h3>97% mite removal · Scheduled heat cycle</h3>
      <p>A scheduled heat cycle removes bed mites from the cover automatically. No chemical sprays. No extra treatment before bed.</p>
    </div>
  </div>
</article>
```

- [ ] **Step 3: Run the focused markup tests**

Run:

```powershell
node --test --test-name-pattern "six product|showcase|mite-removal" product.test.js
```

Expected: markup and asset tests pass; CSS standardization tests still fail.

### Task 3: Standardize cinematic typography and align the final image

**Files:**
- Modify: `product.css:932-1006`
- Modify: `product.css:1871-1944`

- [ ] **Step 1: Standardize desktop copy width and typography**

Update the shared desktop cinematic rules to:

```css
.product-feature--cinematic .product-feature__copy {
  grid-column: 1;
  grid-row: 1;
  z-index: 2;
  width: min(500px, 100%);
  margin-bottom: clamp(78px, 9vh, 124px);
  align-self: end;
  justify-self: start;
  color: var(--product-paper);
}

.product-feature--cinematic .product-feature__index,
.product-feature--cinematic .product-feature__proof {
  font-size: 0.7rem;
  line-height: 1.5;
}

.product-feature--cinematic .product-feature__index {
  margin-bottom: 24px;
}

.product-feature--cinematic .product-feature__proof {
  margin-top: 26px;
}

.product-feature--cinematic .product-feature__copy h3 {
  max-width: 14ch;
  font-size: clamp(2.8rem, 4.4vw, 4.7rem);
  line-height: 0.98;
}

.product-feature--cinematic .product-feature__copy > p:not(.product-feature__index, .product-feature__proof) {
  max-width: 48ch;
  margin-top: 24px;
  color: rgba(244, 245, 241, 0.76);
  font-size: clamp(0.98rem, 1vw, 1.08rem);
  line-height: 1.62;
}

.product-feature--mite .product-feature__media img {
  object-position: center 48%;
}
```

- [ ] **Step 2: Keep the companion copy aligned with the shared hierarchy**

Change the desktop companion copy width from `min(34%, 430px)` to:

```css
width: min(38%, 500px);
```

Do not add companion-specific heading or body font sizes.

- [ ] **Step 3: Standardize mobile typography and crop**

Replace the current mobile cinematic heading rule with:

```css
.product-feature--cinematic .product-feature__copy h3 {
  max-width: 14ch;
  font-size: clamp(2.3rem, 10.5vw, 3.15rem);
}
```

Add within `@media (max-width: 720px)`:

```css
.product-feature--cinematic .product-feature__copy > p:not(.product-feature__index, .product-feature__proof) {
  max-width: 46ch;
  font-size: 0.96rem;
  line-height: 1.58;
}

.product-feature--mite .product-feature__media img {
  object-position: 62% center;
}
```

- [ ] **Step 4: Run focused tests**

Run:

```powershell
node --test --test-name-pattern "showcase|mite-removal|full-bleed|mobile viewport" product.test.js
```

Expected: all selected tests pass.

### Task 4: Verify the integrated result

**Files:**
- Verify: `product.html`
- Verify: `product.css`
- Verify: `product.test.js`
- Verify: `images/mite-free-v2.png`

- [ ] **Step 1: Run formatting and source checks**

Run:

```powershell
git diff --check -- product.html product.css product.test.js
rg -n "picsum\.photos/seed/mite-free-cover|A scheduled hygiene cycle|97% mite removal|mite-free-v2" product.html product.test.js
```

Expected: no whitespace errors, no old random-image URL, and the approved headline appears in markup and tests.

- [ ] **Step 2: Run the full product suite**

Run:

```powershell
node --test product.test.js
```

Expected: all tests related to this feature and the cinematic system pass. If the known Privacy footer-link test still fails, report it separately as a pre-existing unrelated failure.

- [ ] **Step 3: Check responsive rendering**

Start the site:

```powershell
npm start
```

Inspect `http://localhost:3000/product.html` at desktop, tablet, and 390-pixel width. Confirm the heading scale is consistent, copy baselines align, the woman remains visible, the text sits over the dark left side on desktop, and the mobile crop retains the woman and bed.

- [ ] **Step 4: Review the final diff without staging unrelated work**

Run:

```powershell
git diff -- product.html product.css product.test.js
git status --short -- images/mite-free-v2.png product.html product.css product.test.js
```

Expected: only the planned feature, typography, crop, and regression-test changes are attributable to this implementation. Leave the implementation unstaged because these source files contained unrelated user changes before this task.
