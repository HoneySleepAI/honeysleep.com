# Landing Feature Section Design

## Objective

Replace the equal-weight feature cards in “Engineered for the whole night” with a cleaner interactive section that makes HoneySleep’s two core ideas immediately understandable:

1. Automated dual-side temperature control.
2. A complete sleep system connecting the bed, bedside screen, pillow, quilt, eye mask, and future sleep products.

## Information Hierarchy

The section uses one asymmetric two-column stage.

- The larger left panel is the interactive performance story. Temperature control is selected first and receives the strongest media treatment.
- The smaller right panel is the persistent complete-system story. It never changes when a stat tab is selected.
- Sound in the cover, bedside screen, local AI processing, and gentle wake vibration remain visible inside the system panel as compact supporting rows.
- Supporting capabilities are not tabs and do not compete with the two core features.

## Interaction

Three accessible stat tabs appear above the active media in this exact order:

1. `48–115°F` — Temperature control
2. `<30 dB` — Quiet operation
3. `97%` — Mite removal rate

Selecting a tab changes only the left-hand image, headline, supporting copy, and detail line. Tabs support pointer interaction plus Arrow Left, Arrow Right, Home, and End keyboard navigation. The first tab is active without JavaScript so the section remains useful during progressive enhancement.

## Content

The temperature state leads with “Two sleepers. Two temperatures.” and explains automatic independent adjustment through the night.

The complete-system panel leads with “Your whole sleep setup, working as one.” It explicitly names the bed, pillow, quilt, eye mask, and bedside screen.

Supporting capability copy stays direct:

- Sound in the cover: audio without earbuds.
- Bedside screen: bedtime controls without reaching for a phone.
- Local AI processing: core sleep data processed in the room.
- Gentle wake vibration: a quiet wake-up that does not disturb a partner.

## Visual Direction

- Charcoal section background and performance panel.
- Warm ivory complete-system panel to distinguish the second core feature.
- Copper is reserved for system labels and relationships.
- Ice blue appears only as the active temperature signal.
- Corners remain restrained at 6px.
- Hierarchy comes from scale, spacing, borders, and contrast.
- Do not use decorative feature icons, numbered circles, pills with symbolic glyphs, gradients used as decoration, or equal card grids.

## Responsive Behavior

Desktop uses the asymmetric two-column stage. Below the tablet breakpoint the system panel stacks under the performance panel. On narrow screens the stat row scrolls horizontally as one stable control, while the page itself must not overflow horizontally. Supporting capabilities remain a two-column list unless their copy no longer fits, then collapse to one column.

## Accessibility And Localization

- Use semantic `button`, `role="tablist"`, `role="tab"`, and `role="tabpanel"` relationships.
- Keep visible focus styles and respect reduced motion.
- Images use meaningful alt text; inactive decorative image layers are hidden from assistive technology.
- Add Chinese translations for all new visible strings and accessibility labels.

## Validation

- Structural tests confirm stat order, two core panels, four supporting capabilities, icon-free markup, media assets, and script loading.
- Unit tests confirm tab wrapping, keyboard navigation, selection state, and invalid markup handling.
- Browser checks cover all three tab states, desktop layout, mobile stacking, focus visibility, and absence of page-level horizontal overflow.

