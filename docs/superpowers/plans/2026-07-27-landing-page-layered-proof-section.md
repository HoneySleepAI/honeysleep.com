# Landing Page Layered Proof Section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the vague landing-page evidence statement with an asymmetric, layered trust section that combines an honest beta-story launch state, an existing sleep-science article, and three inspectable evidence paths.

**Architecture:** Keep the implementation static and local to the existing landing page. Replace the current evidence HTML in `index.html`, replace only its associated rules in `landing.css`, and extend `landing.test.js` before implementation so unsupported claims, dead links, structure, and responsive behavior remain guarded. No new JavaScript or dependency is required because the launch state uses links and non-interactive status text rather than fake video controls.

**Tech Stack:** Static HTML5, CSS Grid, Node.js built-in test runner, existing landing-page design tokens

---

## File map

- Modify `landing.test.js`: define the required proof hierarchy and content-integrity checks before production markup changes.
- Modify `index.html`: replace only the `<section class="evidence">` block with the approved layered proof structure.
- Modify `landing.css`: replace legacy split-image evidence rules and update shared heading and responsive selectors.
- Create no production files and add no dependencies.

### Task 1: Lock the proof hierarchy into failing tests

**Files:**
- Modify: `landing.test.js:39-43`

- [ ] **Step 1: Replace the existing proof test with structural and integrity tests**

Replace:

```js
test('proof content avoids unsupported social-proof claims', () => {
  assert.doesNotMatch(html, /98%|Stanford|Dr\. Sarah Lin|James K\./);
  assert.doesNotMatch(html, /href="#"/);
  assert.doesNotMatch(html, /[\u2013\u2014]/);
});
```

with:

```js
test('landing proof section layers human, scientific, and inspectable evidence', () => {
  const storyPanels = html.match(/class="evidence-story(?:\s[^"]*)?"/g) || [];
  const ledgerItems = html.match(/class="evidence-ledger__item"/g) || [];

  assert.equal(storyPanels.length, 2);
  assert.equal(ledgerItems.length, 3);
  assert.match(html, /Proof, from the bedroom to the lab\./);
  assert.match(html, /Beta sleeper stories/);
  assert.match(html, /Why temperature shapes sleep/);
  assert.match(html, /Prototype testing/);
  assert.match(html, /Private by architecture/);
  assert.match(html, /Source-linked claims/);
});

test('landing proof section uses honest launch states and valid destinations', () => {
  assert.match(html, /Testing report in preparation/);
  assert.match(html, /href="\.\/blog-article\.html"/);
  assert.match(html, /href="\.\/product\.html#product-features"/);
  assert.match(html, /href="\.\/blogs-science\.html"/);
  assert.doesNotMatch(html, /98%|Stanford|Dr\. Sarah Lin|James K\./);
  assert.doesNotMatch(html, /href="#"/);
  assert.doesNotMatch(html, /[\u2013\u2014]/);
});
```

- [ ] **Step 2: Add CSS contract assertions to the responsive stylesheet test**

Change the existing test to:

```js
test('landing stylesheet includes responsive and reduced-motion fallbacks', () => {
  assert.match(css, /\.landing-hero/);
  assert.match(css, /\.audience-panels/);
  assert.match(css, /\.evidence__media-grid\s*{[^}]*grid-template-columns:\s*minmax\(0, 1\.45fr\) minmax\(280px, 0\.75fr\);/s);
  assert.match(css, /\.evidence-ledger\s*{[^}]*grid-template-columns:\s*repeat\(3, minmax\(0, 1fr\)\);/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.evidence__media-grid\s*{[^}]*grid-template-columns:\s*1fr;/s);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.evidence-ledger\s*{[^}]*grid-template-columns:\s*1fr;/s);
  assert.match(css, /prefers-reduced-motion: reduce/);
});
```

- [ ] **Step 3: Run the landing-page tests and verify the new contract fails**

Run:

```powershell
node --test landing.test.js
```

Expected: FAIL in the new proof structure test because the page still contains one `.evidence__media` figure, no `.evidence-story` panels, and no `.evidence-ledger__item` elements.

- [ ] **Step 4: Commit the failing tests**

```powershell
git add landing.test.js
git commit -m "test: define layered landing proof section"
```

### Task 2: Replace the evidence promise with the approved layered markup

**Files:**
- Modify: `index.html:219-235`
- Test: `landing.test.js`

- [ ] **Step 1: Replace the complete legacy evidence section**

Replace the existing `<section class="evidence reveal-on-scroll" ...>` block with:

```html
      <section class="evidence reveal-on-scroll" id="trust" aria-labelledby="evidence-heading">
        <div class="landing-shell">
          <header class="evidence__header">
            <div>
              <p class="evidence__eyebrow">Real sleepers · Independent experts · Open methods</p>
              <h2 id="evidence-heading">Proof, from the bedroom to the lab.</h2>
            </div>
            <p class="evidence__lede">See what changes for real sleepers, understand why temperature matters, and inspect the methods and sources behind every product claim.</p>
          </header>

          <div class="evidence__media-grid">
            <article class="evidence-story evidence-story--sleeper" aria-labelledby="sleeper-story-heading">
              <img src="./images/user-couple.png" alt="Two sleepers resting together under the HoneySleep cover" loading="lazy" decoding="async" />
              <div class="evidence-story__shade" aria-hidden="true"></div>
              <div class="evidence-story__copy">
                <p class="evidence-story__label">Beta sleeper stories</p>
                <h3 id="sleeper-story-heading">Real nights, documented.</h3>
                <p>We are preparing first-person stories with verified identities, consent, and the context behind each experience.</p>
                <span class="evidence-story__status">Stories coming soon</span>
              </div>
            </article>

            <a class="evidence-story evidence-story--science" href="./blog-article.html" aria-labelledby="science-story-heading">
              <img src="./images/blog/thermoregulation.webp" alt="A sleeper resting in warm evening light" loading="lazy" decoding="async" />
              <div class="evidence-story__shade" aria-hidden="true"></div>
              <div class="evidence-story__copy">
                <p class="evidence-story__label">Sleep science</p>
                <h3 id="science-story-heading">Why temperature shapes sleep</h3>
                <span class="evidence-story__link">Read the field note <span aria-hidden="true">&#8594;</span></span>
              </div>
            </a>
          </div>

          <div class="evidence-ledger" aria-label="HoneySleep evidence paths">
            <article class="evidence-ledger__item">
              <span class="evidence-ledger__number">01</span>
              <h3>Prototype testing</h3>
              <p>Methods, sample details, results, and limitations will appear together in one readable report.</p>
              <span class="evidence-ledger__status">Testing report in preparation</span>
            </article>
            <article class="evidence-ledger__item">
              <span class="evidence-ledger__number">02</span>
              <h3>Private by architecture</h3>
              <p>Core sleep processing stays on the bedside system instead of sending bedroom data away.</p>
              <a href="./product.html#product-features">View the product architecture <span aria-hidden="true">&#8594;</span></a>
            </article>
            <article class="evidence-ledger__item">
              <span class="evidence-ledger__number">03</span>
              <h3>Source-linked claims</h3>
              <p>Product statements connect to primary research and verified testing as evidence becomes available.</p>
              <a href="./blogs-science.html">Explore the evidence <span aria-hidden="true">&#8594;</span></a>
            </article>
          </div>

          <footer class="evidence__footer">
            <p>Methods, limitations, and sources will be added as each claim is verified.</p>
            <a class="landing-text-link" href="./blogs-science.html">Read the sleep science <span aria-hidden="true">&#8594;</span></a>
          </footer>
        </div>
      </section>
```

- [ ] **Step 2: Run the landing tests to confirm markup passes and CSS contracts still fail**

Run:

```powershell
node --test landing.test.js
```

Expected: the two proof-content tests PASS. The responsive stylesheet test FAILS because the new CSS selectors are not implemented yet.

- [ ] **Step 3: Commit the semantic markup**

```powershell
git add index.html
git commit -m "feat: add layered landing proof content"
```

### Task 3: Implement the asymmetric media grid and evidence ledger

**Files:**
- Modify: `landing.css:289-298`
- Modify: `landing.css:643-706`
- Modify: `landing.css:888-921`
- Modify: `landing.css:1018-1054`
- Modify: `landing.css:1170-1173`
- Modify: `landing.css:1236-1239`
- Test: `landing.test.js`

- [ ] **Step 1: Update the shared display-heading selector**

In the heading selector near line 289, replace `.evidence__copy h2` with `.evidence__header h2`:

```css
.landing-proof__copy h2,
.engineering__copy h2,
.audiences__intro h2,
.evidence__header h2,
.landing-footer__copy h2 {
  font-size: clamp(2.55rem, 4.8vw, 4.7rem);
  font-weight: 500;
  line-height: 0.98;
  letter-spacing: -0.052em;
}
```

- [ ] **Step 2: Replace all legacy evidence component rules**

Replace the CSS from `/* Evidence */` through `.evidence__copy .landing-text-link` with:

```css
/* Evidence */
.evidence {
  padding: clamp(130px, 14vw, 210px) 0;
  background:
    radial-gradient(circle at 8% 18%, rgba(45, 81, 118, 0.18), transparent 34%),
    radial-gradient(circle at 90% 65%, rgba(190, 112, 55, 0.1), transparent 29%),
    var(--landing-bg);
}

.evidence__header {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(320px, 0.72fr);
  align-items: end;
  gap: clamp(44px, 7vw, 110px);
  margin-bottom: 48px;
}

.evidence__eyebrow,
.evidence-story__label {
  color: var(--landing-accent);
  font-family: "JetBrains Mono", monospace;
  font-size: 0.69rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  line-height: 1.45;
  text-transform: uppercase;
}

.evidence__eyebrow {
  margin-bottom: 18px;
}

.evidence__lede {
  max-width: 43ch;
  color: var(--landing-muted);
  font-size: 1.04rem;
  line-height: 1.66;
}

.evidence__media-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(280px, 0.75fr);
  gap: 16px;
}

.evidence-story {
  position: relative;
  min-height: 430px;
  overflow: hidden;
  border-radius: var(--landing-radius);
  color: var(--landing-text);
  text-decoration: none;
  isolation: isolate;
}

.evidence-story::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 2;
  border: 1px solid rgba(255, 255, 255, 0.11);
  border-radius: inherit;
  pointer-events: none;
  transition: border-color 260ms ease, box-shadow 260ms ease;
}

.evidence-story img {
  width: 100%;
  height: 100%;
  min-height: 430px;
  display: block;
  object-fit: cover;
  filter: saturate(0.78) brightness(0.72);
  transition: transform 650ms var(--landing-ease), filter 300ms ease;
}

.evidence-story--sleeper img {
  object-position: 52% center;
}

.evidence-story--science img {
  object-position: 50% 36%;
}

.evidence-story__shade {
  position: absolute;
  inset: 0;
  z-index: 1;
  background:
    linear-gradient(180deg, rgba(5, 7, 10, 0.08) 28%, rgba(5, 7, 10, 0.92) 100%),
    linear-gradient(90deg, rgba(7, 16, 27, 0.26), transparent 62%);
}

.evidence-story--science .evidence-story__shade {
  background:
    linear-gradient(180deg, rgba(5, 7, 10, 0.1) 25%, rgba(5, 7, 10, 0.94) 100%),
    linear-gradient(90deg, rgba(46, 25, 12, 0.18), transparent 70%);
}

.evidence-story__copy {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 3;
  padding: 34px;
}

.evidence-story__copy h3 {
  max-width: 18ch;
  margin-top: 12px;
  font-size: clamp(1.55rem, 2.8vw, 2.45rem);
  font-weight: 500;
  line-height: 1.04;
  letter-spacing: -0.042em;
}

.evidence-story--science .evidence-story__copy h3 {
  font-size: clamp(1.45rem, 2.1vw, 2rem);
}

.evidence-story__copy > p:not(.evidence-story__label) {
  max-width: 44ch;
  margin-top: 13px;
  color: rgba(242, 243, 245, 0.7);
  font-size: 0.93rem;
  line-height: 1.55;
}

.evidence-story__status,
.evidence-story__link {
  display: inline-block;
  margin-top: 19px;
  color: rgba(242, 243, 245, 0.82);
  font-size: 0.82rem;
  font-weight: 500;
}

.evidence-story__status {
  color: rgba(242, 243, 245, 0.55);
}

.evidence-story[href]:hover::after,
.evidence-story[href]:focus-visible::after {
  border-color: rgba(233, 161, 90, 0.5);
  box-shadow: inset 0 0 0 1px rgba(233, 161, 90, 0.12);
}

.evidence-story[href]:hover img,
.evidence-story[href]:focus-visible img {
  transform: scale(1.025);
  filter: saturate(0.84) brightness(0.78);
}

.evidence-story[href]:focus-visible {
  outline: 2px solid var(--landing-accent);
  outline-offset: 4px;
}

.evidence-ledger {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 18px;
  border-top: 1px solid var(--landing-line-strong);
  border-bottom: 1px solid var(--landing-line);
}

.evidence-ledger__item {
  min-width: 0;
  padding: 29px 27px 27px;
  border-right: 1px solid var(--landing-line);
}

.evidence-ledger__item:last-child {
  border-right: 0;
}

.evidence-ledger__number {
  color: var(--landing-accent);
  font-family: "JetBrains Mono", monospace;
  font-size: 0.71rem;
  font-variant-numeric: tabular-nums;
}

.evidence-ledger__item h3 {
  margin-top: 31px;
  font-size: 1.04rem;
  font-weight: 500;
  letter-spacing: -0.018em;
}

.evidence-ledger__item p {
  max-width: 34ch;
  margin-top: 10px;
  color: var(--landing-muted);
  font-size: 0.9rem;
  line-height: 1.55;
}

.evidence-ledger__item a,
.evidence-ledger__status {
  display: inline-block;
  margin-top: 21px;
  font-size: 0.79rem;
  font-weight: 500;
}

.evidence-ledger__item a {
  color: var(--landing-text);
  text-decoration: none;
  transition: color 220ms ease;
}

.evidence-ledger__item a:hover,
.evidence-ledger__item a:focus-visible {
  color: var(--landing-accent);
}

.evidence-ledger__status {
  color: var(--landing-faint);
}

.evidence__footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 30px;
  padding-top: 27px;
}

.evidence__footer p {
  max-width: 56ch;
  color: var(--landing-faint);
  font-size: 0.79rem;
  line-height: 1.55;
}

.evidence__footer .landing-text-link {
  flex: 0 0 auto;
}
```

- [ ] **Step 3: Remove obsolete evidence participation from the 1040-pixel layout rules**

Change:

```css
  .landing-proof__layout,
  .engineering__layout,
  .evidence__layout {
    grid-template-columns: 1fr;
  }

  .landing-proof__copy,
  .engineering__copy,
  .evidence__copy {
    max-width: 680px;
  }
```

to:

```css
  .landing-proof__layout,
  .engineering__layout {
    grid-template-columns: 1fr;
  }

  .landing-proof__copy,
  .engineering__copy {
    max-width: 680px;
  }
```

Delete the obsolete `.evidence__media` and `.evidence__media img` rules from the same media query.

- [ ] **Step 4: Update the mobile section and heading selectors**

In the `@media (max-width: 760px)` section, remove `.evidence__layout` from the shared gap selector and change `.evidence__copy h2` to `.evidence__header h2` in the shared heading selector.

Then add:

```css
  .evidence__header {
    grid-template-columns: 1fr;
    align-items: start;
    gap: 24px;
    margin-bottom: 36px;
  }

  .evidence__lede {
    max-width: 42ch;
  }

  .evidence__media-grid {
    grid-template-columns: 1fr;
  }

  .evidence-story,
  .evidence-story img {
    min-height: 390px;
  }

  .evidence-story__copy {
    padding: 26px 22px;
  }

  .evidence-ledger {
    grid-template-columns: 1fr;
  }

  .evidence-ledger__item {
    padding: 25px 0;
    border-right: 0;
    border-bottom: 1px solid var(--landing-line);
  }

  .evidence-ledger__item:last-child {
    border-bottom: 0;
  }

  .evidence-ledger__item h3 {
    margin-top: 17px;
  }

  .evidence__footer {
    align-items: flex-start;
    flex-direction: column;
    gap: 20px;
  }
```

- [ ] **Step 5: Replace the obsolete 480-pixel evidence rules**

Delete:

```css
  .evidence__media,
  .evidence__media img {
    min-height: 400px;
  }
```

Add:

```css
  .evidence-story,
  .evidence-story img {
    min-height: 350px;
  }

  .evidence-story__copy h3 {
    font-size: 1.7rem;
  }
```

- [ ] **Step 6: Run the focused tests and verify all landing contracts pass**

Run:

```powershell
node --test landing.test.js
```

Expected: all tests in `landing.test.js` PASS.

- [ ] **Step 7: Commit the visual implementation**

```powershell
git add landing.css
git commit -m "style: build layered landing proof section"
```

### Task 4: Verify the section in context and close regressions

**Files:**
- Modify only if verification reveals a defect: `index.html`, `landing.css`, `landing.test.js`

- [ ] **Step 1: Run all repository tests**

Run:

```powershell
node --test about.test.js blog.test.js chat-widget.test.js knowledge.test.js landing.test.js navigation.test.js product.test.js support.test.js
```

Expected: all repository tests PASS with zero failures.

- [ ] **Step 2: Run markup and stylesheet sanity checks**

Run:

```powershell
rg -n 'href="#"|98%|Stanford|Dr\. Sarah Lin|James K\.|[–—]' index.html
```

Expected: no matches.

Run:

```powershell
rg -n 'evidence__layout|evidence__media|evidence__copy|evidence__commitments' index.html landing.css
```

Expected: no matches.

- [ ] **Step 3: Start the local site**

Run:

```powershell
npm start
```

Expected: the Express preview reports its local URL and serves `index.html` without an exception.

- [ ] **Step 4: Capture and inspect desktop rendering**

At a 1440 by 1000 viewport, capture the `#trust` section and verify:

- the sleeper story is visibly dominant
- the science story remains legible and secondary
- both images have sufficient lower-gradient contrast
- all three ledger entries share aligned headings and dividers
- the final evidence footer leads naturally into the waitlist footer

- [ ] **Step 5: Capture and inspect mobile rendering**

At a 390 by 844 viewport, capture the `#trust` section and verify:

- header, stories, ledger items, and footer stack in the intended order
- no horizontal overflow occurs
- links and status text remain distinguishable
- each interactive link has a comfortable touch target
- the section does not create an excessive blank area before the waitlist footer

- [ ] **Step 6: Verify keyboard and reduced-motion behavior**

Navigate through the science card, ledger links, and footer link using the keyboard. Confirm visible focus rings. Enable reduced motion and confirm image hover transforms and existing scroll reveals do not create required motion.

- [ ] **Step 7: Apply any verification-only correction and rerun tests**

If a defect is found, make the smallest correction in the relevant file, then run:

```powershell
node --test about.test.js blog.test.js chat-widget.test.js knowledge.test.js landing.test.js navigation.test.js product.test.js support.test.js
```

Expected: all repository tests PASS.

- [ ] **Step 8: Commit verification corrections if any were required**

```powershell
git add index.html landing.css landing.test.js
git commit -m "fix: polish layered landing proof section"
```

Skip this commit if verification required no changes.
