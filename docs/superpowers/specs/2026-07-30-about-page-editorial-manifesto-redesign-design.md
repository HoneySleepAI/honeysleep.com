# HoneySleep About Page Editorial Redesign

## Summary

Rebuild `about.html` as a restrained company and culture page. The narrative has three parts:

1. HoneySleep's company overview and long-term mission.
2. Tony Zhao's founder story, pain point, and reason for starting the company.
3. The present-day team and HoneySleep's single core value.

The page is not a product explainer. It removes the current product-principle sequence, product-status copy, image-heavy feature rows, United States positioning, section labels, and main-content sales CTA.

The final core value is:

> 好眠可及，科技无扰
>
> Good sleep within reach. Technology without intrusion.

## Goals

- Present HoneySleep as a company with a clear mission, founder motivation, and culture.
- Explain the long-term goal of a complete sleep system that gives the phone no reason to remain in the bedroom.
- Keep the founder story specific, readable, and human.
- Express company culture through one memorable bilingual value rather than a list of corporate principles.
- Reduce the main page to one atmospheric hero image and no other renderings.
- Preserve the existing navigation, footer, localization script, accessibility, and responsive support.

## Non-Goals

- Do not present product features, specifications, preview status, testing progress, or availability.
- Do not emphasize HoneySleep as an American company or suggest it only serves American bedrooms.
- Do not add founder, employee, office, lifestyle, or product renderings below the hero.
- Do not add invented employee names, biographies, quotations, headcount, or performance claims.
- Do not redesign the global navigation or footer.
- Do not add a frontend framework or animation library.

## Visual Direction

### Character

- High-end editorial composition on the existing near-black, warm ivory, muted cyan, and warm neutral palette.
- Strong sans-serif display typography with readable body copy and generous negative space.
- Hairline rules and asymmetric text grids create structure without cards.
- Section hierarchy comes from scale, spacing, and contrast. The main page uses no eyebrows, kickers, numbered labels, category tags, or decorative captions.
- Restrained motion only: subtle opacity and vertical reveals, with full reduced-motion support.

### Image Policy

The main About page uses exactly one meaningful image: the atmospheric hero bedroom image.

- The hero image establishes the HoneySleep world and leaves a calm, dark area for the headline.
- The founder story is text-only.
- The team and culture section is text-only.
- The current founder sleeper image, three principle images, and mission dashboard image are removed from the HTML structure rather than hidden with CSS.
- The global footer is outside this image count and remains unchanged.

## Content Structure And Final Copy

### 1. Company Overview And Mission

This is the hero and opening statement. It has no visible label above the headline.

**Headline:**

> Sleep should ask less of you.

**Body:**

> HoneySleep exists because the bedroom has become crowded with things that ask for attention. We want to move in the other direction.

> Our mission is to make genuinely good sleep easier to afford, then build toward a complete sleep system that lets the phone stay outside the bedroom.

> No settings to change in the middle of the night. No dashboard waiting first thing in the morning. The room should know enough to help and be quiet enough to leave you alone.

The hero image sits behind the content with enough tonal control for readable text. The composition remains philosophical and company-led. It contains no product feature list, button, or waitlist form.

### 2. Founder Story

This section has no label, date kicker, portrait, or rendering.

**Headline:**

> Tony kept waking up tired.

**Body:**

> Tony Zhao started HoneySleep after too many mornings that felt the same. He had spent enough time in bed, but he did not feel rested.

> He tried the usual gadgets, apps, and routines. The systems that seemed capable were expensive and often came with monthly fees. The affordable ones mostly produced more data and another screen to check.

> Tony wanted something different: sleep technology people could afford, which handled more of the night without turning sleep into a project. That became the reason for HoneySleep.

The copy uses a wide editorial headline and a narrower reading column. Desktop may use two body columns if the reading order remains obvious. Mobile uses one column.

### 3. Team And Culture

This section contains the only provisional team description. It must be verified by the founder before a public production launch.

**Team introduction:**

> HoneySleep is still a small, founder-led company. The team works across research, design, engineering, and the day-to-day work of building the company.

**Core value in Chinese:**

> 好眠可及，科技无扰

**English expression:**

> Good sleep within reach. Technology without intrusion.

**Supporting copy:**

> It is the standard behind how we work and make decisions: bring good sleep within reach, while keeping technology from taking more attention than it gives back.

The bilingual value is the dominant typographic moment after the hero. Do not add a culture-value grid, icons, labels, invented team quotes, or additional principles.

## Closing Behavior

- Remove the main-content `We're starting with the cover` early-access section because it changes the page back into a product pitch.
- End the main narrative with the team and culture statement.
- Retain the existing global footer and its waitlist form unchanged.
- Preserve `about.js` support for the footer form and mobile navigation. Remove selectors or branches that only serve deleted main-content elements if they are no longer needed.

## Metadata

- Keep the title `About HoneySleep`.
- Replace the current United States-led description.
- Final description: `Meet HoneySleep, read Tony Zhao's founder story, and learn the mission and culture behind a quieter, more accessible way to sleep.`
- Use the atmospheric HoneySleep bedroom image for Open Graph sharing.

## Responsive Behavior

- Keep the desktop content width close to the existing 1160px shell.
- The hero should reveal a hint of the founder section on common laptop and desktop viewports.
- The founder story may use an asymmetric desktop grid but collapses to one readable column below 760px.
- The bilingual culture statement uses stable breakpoint sizes and balanced wrapping. Do not size type directly from viewport width.
- Chinese and English lines must remain legible without overlap at 320px width.
- The footer keeps its existing responsive behavior.

## Accessibility

- Preserve the skip link, semantic landmarks, heading order, keyboard navigation, and visible focus styles.
- Give the hero image descriptive alt text without unsupported claims.
- Mark the Chinese value with `lang="zh-Hans"` and retain English as the document language.
- Do not rely on animation, color, or the removed labels to communicate section hierarchy.
- Respect `prefers-reduced-motion`.
- Maintain WCAG AA contrast for body text, navigation, forms, and focus indicators.

## Technical Approach

- Continue using vanilla HTML, CSS, and the existing `about.js` behavior.
- Preserve the user-added `localization.js` include in `about.html`.
- Rewrite the main content structure in `about.html` around the three approved sections.
- Replace image-heavy rules in `about.css` with hero, founder-copy, and culture-statement layouts.
- Remove obsolete About-page CSS for founder media, company strip, principle media rows, mission media, and main CTA.
- Keep the global footer markup and shared waitlist data attributes intact.
- Do not modify unrelated global styles or other pages.

## Verification

- Update and run `about.test.js` for the new copy, structure, one-image count, removed labels, and preserved footer form.
- Run the relevant localization tests because `about.html` includes `localization.js`.
- Verify desktop and mobile layouts with Playwright screenshots.
- Confirm only one meaningful image appears in the main About-page content.
- Confirm the page contains no founder rendering, team rendering, product showcase, product-status copy, American-only positioning, section labels, or main-content waitlist.
- Verify readable wrapping at 320px, 760px, 1024px, and wide desktop widths.
- Test mobile navigation, footer email validation, success and error states, keyboard focus order, and reduced-motion behavior.
- Confirm the browser console contains no errors.
