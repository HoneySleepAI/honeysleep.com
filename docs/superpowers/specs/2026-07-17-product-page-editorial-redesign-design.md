# Product page editorial redesign

## Objective

Replace the current long cinematic/catalog hybrid with a clearer product story that explains what HoneySleep is, how its three physical parts work together, why its five core features matter, and how a visitor joins the private preview.

The current placeholder renderings remain temporary. The redesign must make future rendering swaps predictable without depending on any specific placeholder subject or crop.

## Visual direction

- Deep off-black background, warm-white type, muted teal as the only accent.
- Refined grotesk typography using the existing Outfit and DM Sans font stack.
- One shared content shell for the navigation, hero, sections, CTA, and footer.
- Fixed media-frame contracts: 4:3 hero, 16:10 features, and 3:2 setup.
- Open editorial layouts with rules and whitespace instead of repeated bordered cards.
- Restrained reveal motion; no multi-viewport sticky scroll sequence.

## Page structure

1. **Hero** — benefit-led headline, concise product definition, local waitlist CTA, secondary feature link, compatibility note, and one replaceable 4:3 render.
2. **Product system** — one visual composition explaining the cover, hub, and companion as connected parts.
3. **Five feature chapters** — all five current product features remain, presented as alternating image-and-copy chapters with a stable 16:10 media contract.
4. **Setup timeline** — three steps beside one large replaceable setup render.
5. **Architecture and specifications** — open label/value specifications and an Edge AI versus Cloud AI comparison.
6. **FAQ and assurance** — native accessible disclosure rows plus concise trial, warranty, and shipping reassurance.
7. **Integrated waitlist and footer** — one email form on the product page followed by a simplified footer with working destinations.

## Copy decisions

- Replace “fits any mattress” with Queen/King and 8–16 inch compatibility.
- State that core processing and data remain local by default; do not claim that data can never leave the bedroom.
- Place the processor in the hub, not in the sewn cover.
- Describe mmWave as observing movement and sleep patterns without making unsupported body-temperature or heart-rate measurement claims.
- Describe the hygiene feature as a scheduled heat cycle that supports cover hygiene.
- Remove absolute comparison claims such as “instant” and “you control everything.”

## Responsive behavior

- At 720px and below, replace the full navigation row with a menu button and a contained dropdown.
- Use a single consistent mobile gutter for navigation and all page content.
- Keep the hero render below the fixed ribbon with explicit top clearance.
- Stack feature chapters, timeline, specifications, and comparison content without horizontal clipping.
- Keep the primary CTA visible within the first mobile viewport when practical.

## Interaction and accessibility

- Mobile menu exposes `aria-expanded` and closes on Escape, link selection, or desktop resize.
- FAQ uses native `details`/`summary` controls.
- Reveal motion respects `prefers-reduced-motion`.
- The waitlist form preserves existing validation and `/api/waitlist` submission behavior.
- Meaningful images receive product-context alt text; cinematic placeholders are no longer hidden opacity layers.

## Acceptance criteria

- Exactly five feature chapters are present.
- No legacy cinematic track or 400vh scroll sequence remains.
- Hero CTA targets the product-page waitlist form.
- No dead `href="#"` links remain.
- Desktop and mobile navigation/content share the same shell.
- At 390px, no navigation item or page content is clipped horizontally.
- Existing support tests and new product structure tests pass.

