# HoneySleep Landing Page Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the repetitive landing-page card stack with a cinematic night-to-morning product story while preserving every one of the five existing audience groups and the working waitlist integration.

**Architecture:** Keep the existing static HTML and vanilla JavaScript stack. Replace only `index.html`, add a landing-page-specific `landing.css`, and add a source-level Node test. Existing shared `styles.css`, routes, navigation labels, waitlist field IDs, and API behavior remain intact.

**Tech Stack:** HTML5, CSS Grid/Flexbox, vanilla JavaScript, Node built-in test runner, in-app browser verification.

---

### Task 1: Preserve the current landing page

**Files:**
- Create: `backups/landing-page-2026-07-16-before-cinematic/index.html`
- Create: `backups/landing-page-2026-07-16-before-cinematic/styles.css`
- Create: `backups/landing-page-2026-07-16-before-cinematic/README.md`

- [ ] **Step 1: Copy the current landing source and shared stylesheet**

Run:

```powershell
New-Item -ItemType Directory -Force backups/landing-page-2026-07-16-before-cinematic
Copy-Item index.html backups/landing-page-2026-07-16-before-cinematic/index.html
Copy-Item styles.css backups/landing-page-2026-07-16-before-cinematic/styles.css
```

- [ ] **Step 2: Document the exact revert operation**

Create a README stating that restoring the saved `index.html` and removing the new `landing.css` link returns the homepage to this checkpoint. Restoring the saved `styles.css` is optional because the redesign does not modify the shared stylesheet.

### Task 2: Define the redesign contract with a failing test

**Files:**
- Create: `landing.test.js`
- Test: `landing.test.js`

- [ ] **Step 1: Write structural assertions**

The test must assert:

```js
assert.match(html, /class="landing-page"/);
assert.match(html, /class="landing-hero__media"/);
assert.equal((html.match(/class="night-story__moment"/g) || []).length, 3);
assert.equal((html.match(/class="audience-panel/g) || []).length, 5);
assert.doesNotMatch(html, /98%|Stanford|James K\./);
assert.match(html, /id="waitlistFormFooter"/);
assert.match(css, /prefers-reduced-motion/);
```

- [ ] **Step 2: Run the test and verify RED**

Run: `node --test landing.test.js`

Expected: FAIL because `landing.css` and the new landing classes do not exist yet.

### Task 3: Build the cinematic landing-page structure

**Files:**
- Modify: `index.html`

- [ ] **Step 1: Replace the hero with an image-as-canvas opening**

Use `images/product-front.jpg`, a two-line maximum headline, one primary waitlist CTA, and one secondary product-story link. Add the same mobile navigation toggle pattern already used on `support.html`.

- [ ] **Step 2: Add the compact product proof section**

Use open editorial composition, `product-front.jpg`, and `feature-privacy.jpg`. Present four unboxed qualities: dual-zone climate, on-device intelligence, no subscription, and mattress compatibility.

- [ ] **Step 3: Add the overnight narrative**

Use `feature-temp.jpg` as a panoramic background with exactly three moments: Drift off, Stay asleep, and Wake restored.

- [ ] **Step 4: Replace the feature bento with one engineering spread**

Use `feature-privacy.jpg`, `screen_side.png`, and `feature-sound.jpg`. Retain the current temperature, companion, sound, privacy, and refresh-cycle product ideas without restoring a five-card grid.

- [ ] **Step 5: Preserve all five audience groups**

Keep the existing five titles, descriptions, images, and `#whoitsfor` anchor. Present them as five visible accordion panels on desktop and a horizontal scroll-snap gallery on mobile.

- [ ] **Step 6: Replace fabricated-looking trust content**

Remove the 98% study, Stanford attribution, and invented customer review. Replace them with an honest evidence commitment and a link to the existing sleep-science content.

- [ ] **Step 7: Recompose the waitlist and footer**

Keep `waitlistFormFooter`, `waitlistEmailFooter`, `waitlistSuccessFooter`, `waitlistErrorFooter`, and `/api/waitlist` unchanged. Remove the dead member-login link.

### Task 4: Implement the visual system and responsive behavior

**Files:**
- Create: `landing.css`

- [ ] **Step 1: Add landing-specific design tokens**

Use graphite, midnight blue, smoke silver, and a single amber accent. Cards use 16px radii, buttons use full pills, and images use fixed aspect-ratio frames.

- [ ] **Step 2: Implement seven distinct section layouts**

Implement image-as-canvas hero, off-grid proof spread, full-bleed narrative, editorial engineering grid, five-panel accordion, evidence split, and image-led closing CTA.

- [ ] **Step 3: Add purposeful interaction**

Use button hover/active states, audience-panel expansion, and IntersectionObserver entry reveals. Do not add a global scroll listener.

- [ ] **Step 4: Add mobile fallbacks**

At 760px and below: expose the menu toggle, stack major editorial grids, convert audience panels to scroll-snap cards, keep all five accessible, and ensure the hero CTA remains in the first viewport.

- [ ] **Step 5: Add reduced-motion fallback**

Disable automatic transforms and smooth transitions under `prefers-reduced-motion: reduce`.

### Task 5: Verify and polish

**Files:**
- Test: `landing.test.js`
- Verify: `index.html`, `landing.css`

- [ ] **Step 1: Run the source-level test and verify GREEN**

Run: `node --test landing.test.js`

Expected: PASS.

- [ ] **Step 2: Run the existing test suite**

Run: `npm test`

Expected: existing support tests remain green.

- [ ] **Step 3: Inspect browser renders**

Check desktop around 1265px, mobile around 500px, and narrow mobile around 390px. Verify no horizontal document overflow, exactly five audience panels, visible menu behavior, readable CTA contrast, and correct image cropping.

- [ ] **Step 4: Run final content and pre-flight checks**

Confirm there are no em-dash characters in visible landing copy, no fabricated proof claims, no dead `href="#"`, no duplicate primary CTA labels, no broken images, and no console errors.

