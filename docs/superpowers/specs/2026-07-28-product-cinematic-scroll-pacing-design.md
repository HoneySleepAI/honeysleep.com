# Product Cinematic Scroll Pacing Design

## Goal

Remove the sticky scroll hold from feature 01 and make features 03–06 leave the viewport with less scrolling, while preserving the existing full-screen cinematic presentation and the clear separation around normal-flow sections.

## Approved Experience

### Feature 01: natural full-screen scroll

- “Two sides. Two climates.” remains a full-viewport cinematic poster.
- It scrolls with the document like a normal section and never becomes sticky.
- It does not use a GSAP scrub timeline or consume an extended runway.
- The following “Processing stays in the room.” section enters immediately after feature 01 without an overlay or artificial hold.

### Features 03–06: shorter shared sequence

- The four scenes remain in one bounded sticky cinematic runway.
- Crossfades, copy timing, reverse scrolling, ribbon clearance, and inactive-stage clearing remain unchanged.
- Desktop runway height changes from `480dvh` to `365dvh`.
- Mobile runway height changes from `420svh` to `325svh`.
- These values reduce the usable sticky travel by about 30%, so each scene advances and releases sooner without making the sequence feel abrupt.

## Implementation Shape

- Remove the solo GSAP controller and its extended enhanced-runway sizing.
- Keep the solo runway markup as a structural wrapper so the section remains isolated from neighboring content.
- Do not apply `is-cinematic-ready` or `is-cinematic-active` to the solo runway.
- Keep the existing sequence controller, visibility trigger, active-state gate, and master timeline.
- Adjust only the sequence runway heights needed for the approved pacing.
- Preserve reduced-motion behavior as normal document flow.

## Boundaries

- No cinematic stage may overlay feature 02, product details, setup, proof, waitlist, or other normal-flow content.
- Navigation and the shared ribbon remain visible.
- No copy, imagery, or feature ordering changes are included.
- No new dependencies are required.

## Verification

- Automated tests confirm the solo runway has no sticky controller or extended height.
- Automated tests confirm the sequence uses `365dvh` desktop and `325svh` mobile.
- Desktop and mobile browser checks confirm feature 01 scrolls naturally.
- Scroll-distance sampling confirms features 03–06 release sooner.
- Forward and reverse scrolling confirm normal sections remain free of cinematic overlays.
- Reduced-motion, console health, horizontal overflow, and the full project test suite remain clean.
