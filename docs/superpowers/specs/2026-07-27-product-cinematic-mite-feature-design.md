# Product cinematic mite feature design

## Goal

Make the product showcase feel visually consistent and replace the final placeholder chapter with a clear, evidence-led explanation of HoneySleep's bed-mite cleaning feature.

## Scope

- Standardize typography and copy alignment across the full-screen cinematic product chapters.
- Convert feature `06 / 06` into a full-screen cinematic chapter.
- Replace its external random image with the supplied local rendering `mite_free_v2.png`.
- Preserve the existing GSAP cinematic scrolling, reduced-motion behavior, navigation, and remaining feature content.

## Approved copy

**Headline**

`97% mite removal · Scheduled heat cycle`

**Body**

`A scheduled heat cycle removes bed mites from the cover automatically. No chemical sprays. No extra treatment before bed.`

Feature `06 / 06` has no separate proof line. The headline carries the measured result and mechanism, while the body explains how the feature works without adding unsupported medical or allergy claims.

## Image treatment

- Copy `D:\HoneySleep\w7 official site building\rendering\mite_free_v2.png` into the site's `images` directory with a descriptive local filename.
- Use the image as the full-bleed background for feature `06 / 06`.
- Keep the copy on the left because the person is positioned on the right side of the source image.
- Apply the existing left-side cinematic readability scrim.
- Add a feature-specific class so image positioning can be tuned without changing other chapters.
- On desktop, preserve the woman, bed surface, and warm under-bed lighting while keeping a calm area behind the copy.
- On mobile, shift the crop toward the right enough to retain the woman and bed while leaving the lower copy readable beneath the mobile gradient.

## Typography and alignment

All full-screen cinematic chapters will use one shared hierarchy:

- Headings use one responsive `clamp()` scale, consistent line height, letter spacing, and maximum line width.
- Body copy uses one font size, line height, color, and maximum reading width.
- Feature indices and any retained proof lines use one monospace size and tracking treatment.
- Copy blocks share the same desktop width, bottom alignment, and spacing between index, heading, body, and proof.
- Mobile copy blocks share the same gutter, full available width, bottom spacing, and heading scale.

The companion chapter may keep its contained image composition, but its text hierarchy must match the other cinematic chapters.

## Responsive behavior

- Desktop and tablet retain the current contained sticky cinematic runways.
- Feature `06 / 06` participates in the same cinematic scroll behavior as the existing full-screen chapters.
- Mobile retains `100svh` chapter sizing and the existing bottom readability gradient.
- The mite image receives a scoped mobile `object-position` adjustment to avoid the misplaced final-image crop.
- Reduced-motion mode continues to show every chapter in a stable, readable state without scroll-driven transforms.

## Accessibility

- Use meaningful alt text describing the woman checking the HoneySleep cover after its scheduled mite-cleaning cycle.
- Keep text contrast protected by the existing cinematic overlays.
- Preserve semantic feature numbering and heading order.
- Do not place essential information only in the image or caption.

## Verification

- Confirm no `picsum.photos/seed/mite-free-cover` reference remains.
- Confirm the supplied local mite rendering loads successfully.
- Confirm all cinematic headings, body paragraphs, indices, and proof lines use the standardized rules.
- Inspect desktop, tablet, and 390-pixel-wide mobile layouts.
- Confirm the final image keeps its main subject visible at each viewport.
- Run `node --test product.test.js` and distinguish any pre-existing unrelated failures from regressions introduced by this change.
- Check reduced-motion behavior and ensure the existing cinematic lifecycle tests continue to pass.
