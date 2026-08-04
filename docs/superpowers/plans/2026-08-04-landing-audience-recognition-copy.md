# Landing audience recognition section Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Replace the interactive five-user accordion on the HoneySleep landing page with a zero-click recognition wall using the approved outcome-led copy.

**Architecture:** Keep the existing #whoitsfor section and audience-panel image treatment, but make each panel a static semantic article with always-visible context, headline, and supporting line. Replace the flex expansion and mobile horizontal carousel with a fixed five-column desktop grid and a one-column mobile stack, followed by one shared promise.

**Tech Stack:** Existing semantic HTML, vanilla CSS in landing.css, inline landing-page initialization in index.html, and Node's built-in test runner.

---

### Task 1: Lock the new static content in tests

**Files:**
- Modify: landing.test.js:130-138

- [ ] **Step 1: Replace the accordion-oriented audience test with static recognition assertions**

Use this test body:

~~~js
test('audience section presents five static recognition scenes', () => {
  const section = getSectionWithClass(html, 'audiences');
  const panels = elementsWithClass(section, 'audience-panel');

  assert.equal(panels.length, 5);
  assert.match(section, /Every sleeper is different\. Your bed should know that\./);
  assert.match(section, /HoneySleep adapts to different bodies, different temperatures, and different reasons for needing a better night\./);
  assert.match(section, /Comfort, on both sides\./);
  assert.match(section, /Cool through the night\./);
  assert.match(section, /Wake ready for what comes next\./);
  assert.match(section, /Comfort through changing nights\./);
  assert.match(section, /Recovery that continues overnight\./);
  assert.match(section, /Different needs\. One cover that adapts\./);
  assert.doesNotMatch(section, /audience-panel__button|aria-expanded/);
});
~~~

The test should use the file's existing getSectionWithClass helper and select the audiences section without changing production behavior.

- [ ] **Step 2: Add CSS contract assertions for the static layout**

Add assertions to the existing landing CSS tests that require .audience-panels to use a five-column grid at desktop and .audience-panel to have no flex expansion behavior. Add a mobile assertion that the audience container no longer uses overflow-x: auto or scroll-snap-type.

- [ ] **Step 3: Run the focused test to confirm it fails before implementation**

Run:

~~~bash
node --test landing.test.js
~~~

Expected: FAIL because the current section still contains accordion buttons, the old copy, flex expansion rules, and the horizontal mobile carousel.

### Task 2: Replace the audience markup and remove audience interaction

**Files:**
- Modify: index.html:180-222 (audience section)
- Modify: index.html:348-358 (inline audience initialization)

- [ ] **Step 1: Replace the section intro and five article contents**

Use this structure:

~~~html
<div class="audiences__intro">
  <h2 id="audiences-heading">Every sleeper is different. Your bed should know that.</h2>
  <p>HoneySleep adapts to different bodies, different temperatures, and different reasons for needing a better night.</p>
</div>
<div class="audience-panels" aria-label="Five ways HoneySleep adapts to sleep">
  <article class="audience-panel audience-panel--couple">
    <img src="./images/user-couple.png" alt="Two people sleeping together in bed" loading="lazy" decoding="async" />
    <div class="audience-panel__copy">
      <span class="audience-panel__context">Two sleepers</span>
      <h3 class="audience-panel__title">Comfort, on both sides.</h3>
      <p class="audience-panel__body">Independent temperature zones let each person sleep at the temperature that feels right.</p>
    </div>
  </article>
  <article class="audience-panel audience-panel--hot">
    <img src="./images/user-hot.png" alt="A person sleeping in a cool bedroom" loading="lazy" decoding="async" />
    <div class="audience-panel__copy">
      <span class="audience-panel__context">Hot sleepers</span>
      <h3 class="audience-panel__title">Cool through the night.</h3>
      <p class="audience-panel__body">HoneySleep responds as your body warms, helping you stay comfortable without adjusting the thermostat.</p>
    </div>
  </article>
  <article class="audience-panel audience-panel--performer">
    <img src="./images/user-perf.jpg" alt="A professional waking in a bright bedroom" loading="lazy" decoding="async" />
    <div class="audience-panel__copy">
      <span class="audience-panel__context">Demanding days</span>
      <h3 class="audience-panel__title">Wake ready for what comes next.</h3>
      <p class="audience-panel__body">A steady sleep environment protects the uninterrupted rest that clear, focused mornings depend on.</p>
    </div>
  </article>
  <article class="audience-panel audience-panel--menopause">
    <img src="./images/user-meno.jpg" alt="A woman resting on a bed" loading="lazy" decoding="async" />
    <div class="audience-panel__copy">
      <span class="audience-panel__context">Menopause</span>
      <h3 class="audience-panel__title">Comfort through changing nights.</h3>
      <p class="audience-panel__body">Responsive cooling helps maintain a comfortable sleep environment as your temperature changes.</p>
    </div>
  </article>
  <article class="audience-panel audience-panel--athlete">
    <img src="./images/user-athlete.jpg" alt="An athlete resting on a bed after training" loading="lazy" decoding="async" />
    <div class="audience-panel__copy">
      <span class="audience-panel__context">Athletic recovery</span>
      <h3 class="audience-panel__title">Recovery that continues overnight.</h3>
      <p class="audience-panel__body">A consistent sleep climate supports the deep rest your body depends on after training.</p>
    </div>
  </article>
</div>
<div class="audiences__promise">
  <h3>Different needs. One cover that adapts.</h3>
</div>
~~~

- [ ] **Step 2: Remove the audience click handler**

Delete only the audiencePanels query and its forEach click-handler block. Keep navigation, reduced-motion, and reveal-on-scroll initialization unchanged.

- [ ] **Step 3: Run the focused test**

Run:

~~~bash
node --test landing.test.js
~~~

Expected: The content and interaction assertions pass; layout assertions remain pending until the CSS task is complete.

### Task 3: Convert the accordion styling into a passive recognition wall

**Files:**
- Modify: landing.css:621-730 (audience wall base styles)
- Modify: landing.css:1200-1285 (mobile audience styles)

- [ ] **Step 1: Replace desktop flex expansion with a five-column grid**

Set .audience-panels to display grid, grid-template-columns: repeat(5, minmax(0, 1fr)), gap: 10px, and a stable height using min-height: clamp(500px, 42vw, 590px). Remove flex, is-active, hover expansion, and transition: flex rules.

- [ ] **Step 2: Make copy permanently visible**

Replace .audience-panel__button styles with .audience-panel__copy styles positioned at the bottom of each image. Keep a readable bottom gradient. Make .audience-panel__context the orange uppercase label, .audience-panel__title a compact h3, and .audience-panel__body visible with a maximum width of approximately 28ch.

- [ ] **Step 3: Add the shared promise treatment**

Style .audiences__promise as an unboxed, full-width row below the wall with a top rule and a large but compact heading. Do not add another bordered card or a second interactive control.

- [ ] **Step 4: Replace mobile carousel rules with a vertical stack**

At the existing mobile breakpoint, set .audience-panels to a one-column grid with no horizontal overflow, padding, snap behavior, or scrollbar hiding. Give each panel a stable compact height, preserve the bottom overlay, and keep all five scenes in document flow. At the narrow breakpoint, reduce panel height and copy padding so the longest headline remains inside its panel.

- [ ] **Step 5: Run the focused test**

Run:

~~~bash
node --test landing.test.js
~~~

Expected: PASS for the static copy, no accordion controls, desktop grid, and mobile no-carousel assertions.

### Task 4: Verify the rendered section at desktop and mobile sizes

**Files:**
- No source changes expected.
- Render: output/playwright/landing-audience-recognition-desktop.png
- Render: output/playwright/landing-audience-recognition-mobile.png

- [ ] **Step 1: Start the existing local server**

Run:

~~~powershell
$env:PORT='4176'
node server.js
~~~

Open http://127.0.0.1:4176/index.html#whoitsfor in the browser.

- [ ] **Step 2: Capture a desktop render**

Use the browser screenshot workflow at 1440x1100. Confirm all five context labels and headlines are visible without hover or click, the shared promise is visible below the wall, and no text overlaps the image gradients.

- [ ] **Step 3: Capture a mobile render**

Use a 390x844 viewport. Confirm the panels stack vertically, no horizontal scrollbar is present, and the longest copy fits within its panel.

- [ ] **Step 4: Run the full test suite**

Run:

~~~bash
npm test
~~~

Expected: PASS with no regressions in navigation, localization, product, support, blog, or chat tests.

- [ ] **Step 5: Commit the implementation**

Stage only index.html, landing.css, and landing.test.js, then commit:

~~~bash
git add index.html landing.css landing.test.js
git commit -m "feat: simplify landing audience recognition section"
~~~

### Self-review

- Spec coverage: the plan covers the approved copy, zero-click desktop wall, mobile stack, interaction removal, accessibility, claim guardrails, and desktop/mobile/full-suite verification.
- Placeholder scan: every implementation step names its file, selector or markup target, command, and expected result.
- Type consistency: the plan uses only existing HTML/CSS classes and the existing Node test runner; no new APIs or dependencies are introduced.
