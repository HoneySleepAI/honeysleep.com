# HoneySleep About Page Editorial Manifesto Redesign

## Summary

Redesign `about.html` as a restrained editorial manifesto that explains why HoneySleep exists without turning the page into a product landing page. Typography, spacing, copy, and section rhythm carry the narrative. The page uses two atmospheric images in total: one in the hero and one in the mission section.

The approved hero statement is:

> Sleep should ask less of you.

Affordability belongs in the founder story, where it has context. The page must not emphasize HoneySleep as an American company or suggest that the product is only for American bedrooms.

## Goals

- Establish a high-end, editorial About-page identity.
- Explain Tony Zhao's motivation: everyone should be able to afford genuinely good sleep.
- Reduce the page from six renderings to two meaningful images.
- Keep the founder story entirely image-free.
- Replace abstract startup language with specific, human copy.
- Preserve the current navigation, waitlist behavior, footer, accessibility, and responsive support.

## Non-Goals

- Do not redesign the global navigation or footer.
- Do not add a new JavaScript framework or animation library.
- Do not turn the page into a product specification or sales page.
- Do not add team portraits, founder portraits, decorative renders, feature cards, or fake proof.
- Do not claim that HoneySleep serves only the United States.

## Approved Direction

### Visual Character

- Dark editorial canvas using the existing near-black, warm ivory, muted cyan, and warm neutral palette.
- Strong sans-serif display typography supported by compact monospaced labels.
- Hairline rules, numbered sections, asymmetric grids, and generous negative space.
- No decorative cards, glass panels, gradients used as decoration, or nested containers.
- Restrained motion only: subtle opacity and vertical reveals, with full reduced-motion support.

### Image Policy

The page uses exactly two images:

1. **Hero image:** an atmospheric HoneySleep bedroom or product scene. It establishes the brand world and leaves a quiet area for the headline.
2. **Mission image:** a calm, phone-free bedroom. Nobody should be looking at or operating a screen.

The founder story, affordability statement, and three principles use no images. Existing images for the founder and principles are removed from the page structure rather than hidden with CSS.

Until a new phone-free mission image is available, an existing sleeping-bedroom asset may be reused if it does not contradict the copy. `feature-companion.jpg` must not be used because it shows a person operating a dashboard.

## Page Structure And Copy

### 1. Hero

**Label:** `Why we exist`

**Headline:**

> Sleep should ask less of you.

**Supporting copy:**

> HoneySleep began with a simple frustration: the bedroom was filling up with technology, but rest was not becoming any simpler.

The hero uses the first of the two images. Content sits in the lower portion of the frame with enough tonal contrast for white text. The headline is philosophical rather than transactional; pricing and subscription language do not appear above the fold.

### 2. Founder Story

**Label:** `01 / The founder story / 2025`

**Headline:**

> It started with a hot bed and another bad morning.

**Body:**

> Tony Zhao didn't start with a grand theory about sleep. He was hot, tired, and annoyed by what it cost to fix.

> The systems that did the most cost too much and often came with a monthly fee. The cheaper gadgets were easier to buy, but they didn't do enough. HoneySleep began in that gap.

**Founder statement:**

> Everyone should be able to afford a truly good night's sleep.

The founder statement is an approved paraphrase of the motivation supplied by the founder. It must not be presented as a verbatim historical quotation unless Tony confirms the wording.

This section is image-free. On desktop, the label occupies a narrow rail and the story occupies the main column. The body splits into two readable text columns, followed by the founder statement across the main column. On mobile, everything becomes one column.

### 3. Why A Cover

This replaces the current United States company strip.

**Label:** `Why a cover`

**Headline:**

> Make the bed better. Keep the price honest.

**Body:**

> HoneySleep works with the bed you already own. You shouldn't have to replace a good mattress just to sleep at a better temperature.

The section uses the existing warm ivory color field and contains no image. Its role is to connect the founder's affordability goal to a concrete product decision.

### 4. Early Decisions

**Label:** `02 / Early decisions`

**Headline:**

> Three things we decided at the beginning.

**Introduction:**

> These choices shape what we build and what we leave out.

The principles appear as three numbered editorial rows, not cards and not image-and-copy alternations.

#### 01 — Privacy

**Headline:**

> Your night stays in your room.

**Body:**

> Sleep data is personal. Core processing happens on the local hub, so the system can learn without sending every night to a remote server.

#### 02 — Ownership

**Headline:**

> Pay for the product, not permission to use it.

**Body:**

> The features you bought should keep working. No monthly payment to unlock the comfort system sitting beside your bed.

#### 03 — Restraint

**Headline:**

> You should be asleep, not managing sleep.

**Body:**

> HoneySleep should make small changes while you rest, then get out of the way. No need to check a score at two in the morning. No celebration when it does its job.

### 5. Mission

**Label:** `03 / Where this goes`

**Headline:**

> Less sleep tech to think about.

**Body:**

> The goal isn't a bedroom full of devices. It is a bed that handles more on its own, so the phone can stay somewhere else. Set things up once. Then sleep.

The mission section uses the second and final image. On desktop, the copy occupies the left side and the phone-free bedroom occupies the larger right side. On mobile, copy precedes the image. The image must not show an active phone or someone interacting with a dashboard.

### 6. Early Access

**Label:** `The first product`

**Headline:**

> We're starting with the cover.

**Body:**

> The first HoneySleep product adds dual-zone temperature control, sound, and local processing to the bed you already own. We're still building it. Join early access if you want to follow along.

**Primary action:** `Get early access`

Retain the current email form behavior, validation, success state, and error state. The form stays visually secondary to the page story until this closing section.

## SEO And Metadata

- Change the page description so it no longer leads with `US sleep technology company`.
- Suggested description: `Why HoneySleep is building quieter, more affordable sleep technology that works with the bed you already own.`
- Keep the page title `About HoneySleep`.
- Continue using a relevant HoneySleep bedroom image for Open Graph sharing.

## Responsive Behavior

- Desktop content width remains close to the existing 1160px shell.
- The hero remains large but must reveal the beginning of the next section on common laptop and desktop viewports.
- Founder copy moves from label rail plus two text columns to a single column below 760px.
- Principle rows collapse from number, headline, and body columns into a stacked layout while retaining their numbering and dividers.
- Mission copy precedes its image on mobile.
- Display type uses breakpoint-specific sizes, not viewport-width font scaling.
- Long headings use balanced wrapping and must not overlap adjacent content.

## Accessibility

- Preserve the skip link, semantic landmarks, heading order, keyboard navigation, and visible focus styles.
- Use descriptive alt text for both images.
- The mission image alt text must describe the phone-free bedroom without making unsupported product claims.
- Decorative labels and section numbers remain visible text; they do not replace semantic headings.
- Respect `prefers-reduced-motion` and do not require animation to reveal content.
- Maintain WCAG AA contrast for body text, labels, inputs, and focus indicators.

## Technical Approach

- Continue using vanilla HTML, CSS, and the existing `about.js` behavior.
- Rewrite the main content structure in `about.html` to remove four image figures and introduce editorial rows.
- Replace the image-heavy rules in `about.css` with the approved rail, row, and text-column layouts.
- Keep existing waitlist selectors and data attributes so form behavior remains unchanged.
- Do not modify unrelated global page styles unless a shared rule directly prevents the approved layout.
- Remove obsolete About-page CSS after the new structure is in place.

## Verification

- Run the existing `about.test.js` suite and update assertions only where the approved copy or structure changed.
- Verify the page at desktop and mobile widths with Playwright screenshots.
- Check that only two meaningful images appear in the main About-page content.
- Check that no American-only positioning remains in visible copy or metadata.
- Check the founder story and principles at narrow widths for readable line length and no overflow.
- Test both About-page and footer waitlist forms, including invalid email, success, and error states.
- Verify keyboard focus order, mobile navigation, and reduced-motion behavior.
- Confirm the browser console contains no errors.
