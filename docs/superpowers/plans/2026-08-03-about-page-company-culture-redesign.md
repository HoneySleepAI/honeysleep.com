# About Page Company And Culture Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the HoneySleep About page as a restrained, high-end company story about mission, founder motivation, team, and one bilingual cultural value, with one hero image and no product-led sections.

**Architecture:** Keep the existing vanilla HTML, CSS, and JavaScript shell. Replace only the About page's main narrative and page-specific styles, retain the shared header/footer and footer waitlist behavior, and extend the shared localization dictionary for the approved English copy.

**Tech Stack:** Semantic HTML5, vanilla CSS, vanilla JavaScript, Node.js built-in test runner, shared `localization.js`, Playwright browser verification.

---

### Task 1: Lock The New About-Page Contract With Failing Tests

**Files:**
- Modify: `about.test.js`
- Modify: `localization.test.js`

- [ ] **Step 1: Replace obsolete About assertions with the approved narrative contract**

Assert the exact hero and founder headlines, the one-image main-content policy, the single footer waitlist, the bilingual culture value, the provisional team statement, and the absence of old product/US/label content:

```js
test('about page follows the approved company narrative', () => {
  assert.match(html, /Sleep should ask less of you\./);
  assert.match(html, /Our mission is to make genuinely good sleep easier to afford/);
  assert.match(html, /lets the phone stay outside the bedroom/);
  assert.match(html, /Tony kept waking up tired\./);
  assert.match(html, /HoneySleep is still a small, founder-led company\./);
  assert.match(html, /好眠可及，科技无扰/);
  assert.match(html, /Good sleep within reach\. Technology without intrusion\./);
});

test('main narrative uses one hero image and no product-led sections', () => {
  const main = html.match(/<main id="about-content">([\s\S]*?)<\/main>/)?.[1] || '';
  assert.equal((main.match(/<img\b/g) || []).length, 1);
  assert.equal((html.match(/data-about-waitlist/g) || []).length, 1);
  assert.doesNotMatch(main, /about-(?:eyebrow|kicker|principle|company__label|mission|cta)/);
  assert.doesNotMatch(html, /US sleep technology|American bedrooms|monthly fee standing between|feature-(?:privacy|temp|sound|companion)|user-hot/i);
});
```

- [ ] **Step 2: Add localization assertions for the new About copy**

```js
test('Chinese locale covers the company-led About story', () => {
  const { translateValue } = require('./localization');
  assert.equal(translateValue('Sleep should ask less of you.', 'zh-CN'), '睡眠，本该少一点打扰。');
  assert.equal(translateValue('Tony kept waking up tired.', 'zh-CN'), 'Tony 总是在疲惫中醒来。');
  assert.equal(translateValue('Good sleep within reach. Technology without intrusion.', 'zh-CN'), '好眠可及，科技无扰');
});
```

- [ ] **Step 3: Run the focused tests and verify RED**

Run: `node --test about.test.js localization.test.js`

Expected: FAIL because the current page still contains the old US positioning, six-image product narrative, labels, principles, and two waitlist forms, and the new localization keys do not exist.

---

### Task 2: Rebuild The Semantic About Narrative

**Files:**
- Modify: `about.html`

- [ ] **Step 1: Update metadata and remove US positioning from the header descriptor**

Use the approved description for both search and Open Graph metadata, use the atmospheric bedroom asset for sharing, and change the small brand descriptor to `Sleep technology`:

```html
<meta name="description" content="Meet HoneySleep, read Tony Zhao's founder story, and learn the mission and culture behind a quieter, more accessible way to sleep." />
<meta property="og:description" content="Meet HoneySleep, read Tony Zhao's founder story, and learn the mission and culture behind a quieter, more accessible way to sleep." />
<meta property="og:image" content="./images/product-front.jpg" />
```

- [ ] **Step 2: Replace the entire main narrative with the three approved sections**

Use semantic sections and no visible labels, cards, product feature lists, buttons, or main-content form:

```html
<main id="about-content">
  <section class="about-hero" aria-labelledby="about-title">
    <figure class="about-hero__media">
      <img src="./images/product-front.jpg" alt="A quiet, softly lit HoneySleep bedroom at night" width="1600" height="1200" />
    </figure>
    <div class="about-hero__scrim" aria-hidden="true"></div>
    <div class="about-hero__content about-shell">
      <h1 id="about-title">Sleep should ask less of you.</h1>
      <div class="about-hero__copy">
        <p>HoneySleep exists because the bedroom has become crowded with things that ask for attention. We want to move in the other direction.</p>
        <p>Our mission is to make genuinely good sleep easier to afford, then build toward a complete sleep system that lets the phone stay outside the bedroom.</p>
        <p>No settings to change in the middle of the night. No dashboard waiting first thing in the morning. The room should know enough to help and be quiet enough to leave you alone.</p>
      </div>
    </div>
  </section>
  <section class="about-story" aria-labelledby="founder-title">
    <div class="about-story__inner about-shell">
      <h2 id="founder-title">Tony kept waking up tired.</h2>
      <div class="about-story__copy">
        <p>Tony Zhao started HoneySleep after too many mornings that felt the same. He had spent enough time in bed, but he did not feel rested.</p>
        <p>He tried the usual gadgets, apps, and routines. The systems that seemed capable were expensive and often came with monthly fees. The affordable ones mostly produced more data and another screen to check.</p>
        <p>Tony wanted something different: sleep technology people could afford, which handled more of the night without turning sleep into a project. That became the reason for HoneySleep.</p>
      </div>
    </div>
  </section>
  <section class="about-culture" aria-labelledby="culture-title">
    <div class="about-culture__inner about-shell">
      <p class="about-culture__intro">HoneySleep is still a small, founder-led company. The team works across research, design, engineering, and the day-to-day work of building the company.</p>
      <div class="about-culture__statement">
        <h2 id="culture-title" lang="zh-Hans">好眠可及，科技无扰</h2>
        <p class="about-culture__translation">Good sleep within reach. Technology without intrusion.</p>
      </div>
      <p class="about-culture__explanation">It is the standard behind how we work and make decisions: bring good sleep within reach, while keeping technology from taking more attention than it gives back.</p>
    </div>
  </section>
</main>
```

Preserve the existing footer markup, its one `data-about-waitlist` form, `localization.js`, and `about.js` includes exactly once.

- [ ] **Step 3: Run the About contract tests**

Run: `node --test about.test.js`

Expected: The content and structure tests pass; CSS-specific assertions may remain red until Task 4.

---

### Task 3: Localize The New Story

**Files:**
- Modify: `localization.js`
- Test: `localization.test.js`

- [ ] **Step 1: Replace the obsolete About dictionary block**

Add translations for every new visible sentence, metadata description, brand descriptor, and hero alt text. Preserve the English brand name and keep the bilingual value identical when the Chinese locale is active. Key examples:

```js
'Sleep technology': '睡眠科技',
'Sleep should ask less of you.': '睡眠，本该少一点打扰。',
'Tony kept waking up tired.': 'Tony 总是在疲惫中醒来。',
'好眠可及，科技无扰': '好眠可及，科技无扰',
'Good sleep within reach. Technology without intrusion.': '好眠可及，科技无扰',
'A quiet, softly lit HoneySleep bedroom at night': '夜色中安静、柔和照明的 HoneySleep 卧室',
```

Translate the longer paragraphs in natural, concise Chinese without adding product claims, US positioning, or corporate jargon.

- [ ] **Step 2: Run localization tests and verify GREEN**

Run: `node --test localization.test.js`

Expected: PASS with the new About copy translating to the asserted Chinese values and all shared localization behavior unchanged.

---

### Task 4: Replace Product-Led CSS With Editorial Layouts

**Files:**
- Modify: `about.css`

- [ ] **Step 1: Preserve the shared shell, navigation, focus, footer state, and reduced-motion rules**

Keep `--about-shell: min(1160px, calc(100% - 48px))`, the skip link, mobile menu behavior, visible focus states, footer form success/error selectors, and `prefers-reduced-motion` handling.

- [ ] **Step 2: Replace obsolete founder-media, company-strip, principles, mission, CTA, and main waitlist rules**

Implement three unframed editorial bands:

```css
.about-hero {
  position: relative;
  min-height: min(860px, calc(100dvh - 48px));
  display: grid;
  align-items: end;
  overflow: hidden;
}

.about-hero__content {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(20rem, 0.65fr);
  gap: clamp(3rem, 8vw, 8rem);
  align-items: end;
  padding: 9rem 0 6.5rem;
}

.about-story__inner {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(20rem, 0.7fr);
  gap: clamp(4rem, 10vw, 10rem);
}

.about-culture__statement {
  padding: clamp(3rem, 7vw, 6.5rem) 0;
  border-block: 1px solid var(--about-line);
}

@media (max-width: 760px) {
  .about-hero__content,
  .about-story__inner {
    grid-template-columns: 1fr;
  }
}
```

Use stable breakpoint font sizes rather than viewport-width sizing, cap body measures near 65 characters, use balanced/pretty wrapping, and maintain readable spacing at 320px.

- [ ] **Step 3: Run focused tests and verify GREEN**

Run: `node --test about.test.js localization.test.js`

Expected: 0 failures.

---

### Task 5: Browser And Regression Verification

**Files:**
- Modify only if verification exposes a defect: `about.html`, `about.css`, `about.js`, `localization.js`, `about.test.js`, `localization.test.js`
- Create verification artifacts under: `output/playwright/`

- [ ] **Step 1: Run the full automated suite**

Run: `node --test`

Expected: 0 failures.

- [ ] **Step 2: Start the local server and inspect desktop and mobile layouts**

Run: `npm start`

Verify `http://localhost:<available-port>/about.html` at 1440x900, 1024x768, 760x900, and 320x800. Confirm no text overlap, no clipped bilingual value, a visible hint of the founder section on common desktop viewports, and exactly one main-content image.

- [ ] **Step 3: Verify behavior and accessibility**

Confirm the mobile menu opens, closes by link and Escape, and restores focus; the footer email form shows invalid, loading, success, and error states; keyboard focus is visible; reduced motion removes transitions; Chinese localization translates the new narrative; and the console has no errors.

- [ ] **Step 4: Review the final diff without disturbing unrelated work**

Run: `git diff -- about.html about.css about.test.js localization.js localization.test.js docs/superpowers/plans/2026-08-03-about-page-company-culture-redesign.md`

Expected: Only the approved About-page redesign, localization coverage, tests, and plan are present in the scoped diff. The pre-existing `localization.js` include remains in `about.html`.
