# Functional support subpages design

Date: 2026-08-03
Status: Design approved; written spec awaiting review

## Objective

Replace the current poster-style support subpages with concise, task-oriented guides. A visitor should reach the correct policy or instruction, understand the next step, and act without scanning promotional sections or repeated FAQs.

## Scope

Create four support guides:

- `support-setup.html`: setup, compatibility, cleaning, and storage
- `support-shipping.html`: US availability, private-preview delivery timing, tracking, and international status
- `support-returns.html`: return steps, eligibility, packing requirements, and refund timing
- `support-warranty.html`: claim steps, covered components, exclusions, plus short privacy and HSA/FSA sections that preserve the existing footer anchors

Update the support hub and site navigation where setup currently points to the combined shipping page. Existing shipping, returns, warranty, privacy, and HSA/FSA URLs must remain valid.

## Shared page template

Each guide uses the same semantic structure:

1. Existing site header
2. Breadcrumb back to Support
3. Two-column support shell
4. Sticky desktop sidebar
5. Concise main article
6. Existing site footer

The desktop sidebar contains Support home, Setup & care, Shipping, Returns, and Warranty. The active page is visually distinct. A second group contains anchors for the current article. A small final block links to the concierge on the support hub and to email support.

At mobile widths, the sidebar becomes a compact `Browse support` disclosure above the article. It exposes the same page links and current-page anchors without requiring JavaScript for basic navigation.

## Article structure

Every article begins with a breadcrumb, literal page title, one-sentence summary, and the primary task action where applicable. A compact three-item fact row follows only when the page has three useful values. Content then appears as short numbered steps or plain lists. There are no decorative heroes, trust strips, timelines that repeat the same steps, oversized calls to action, images, or accordion FAQs.

### Setup & care

- Setup in three steps: fit the cover, connect the hub, and place the companion
- Facts: about 5 minutes, no tools, no app
- Compatibility: US Queen and King, 8-16 inch mattress depth, most adjustable bases, contact support for split king
- Cleaning: detach electronics, cold wash with mild detergent, tumble dry low, do not iron, bleach, or dry clean
- Storage: detach electronics, fold loosely, store cool and dry; hub may remain plugged in at under 2 W idle

### Shipping

- Facts: free US shipping, typical 4-6 week private-preview window, tracking when the order leaves the facility
- United States only during private preview
- International visitors are directed to the waitlist
- Order-status help uses an email action that asks for the order number; the page must not imply a live tracking system exists

### Returns

- Primary action: email the order number
- Facts: 30 nights from delivery, prepaid label within one business day, refund processed within five business days of carrier scan
- Steps: request label, pack the complete system in any sturdy box, use prepaid label
- Eligibility: complete system, normal-use wear accepted, no restocking fee; misuse and unauthorized modification excluded
- Partial returns are redirected to warranty support when a component is faulty

### Warranty

- Primary action: email order number and issue description
- Facts: two years from delivery, reply within 48 hours, covered replacements ship before the original is received
- Covered: cover, hub, companion, cables, and power adapter for defects
- Excluded: misuse, unauthorized modification, non-functional wear, direct liquid damage to hub or companion, loss, and theft
- Privacy section keeps `#privacy`: support does not require sleep-log access and core sleep history stays on device by default
- HSA/FSA section keeps `#hsa-fsa`: support can provide an itemized receipt and letter of medical necessity

## Visual system

The pages inherit the existing HoneySleep site design rather than the light mockup palette:

- Background `var(--bg)` (`#050505`)
- Raised surface `var(--surface)` (`#0a0a0c`)
- Primary text `var(--text)` (`#f5f5f7`)
- Existing muted white text values and border treatments from the support hub
- Cyan `var(--cyan)` (`#5af2ff`) for active, focus, and action accents
- Existing Outfit display type and JetBrains Mono utility labels

The UI remains restrained: square or 4-6 px radii, thin dividers, no gradients, no ornamental imagery, and no nested cards. Main article width is limited for readable line length.

## Behavior and content source

`knowledge.json` is the factual source for all product, policy, timing, and support claims. The HTML keeps important content server-rendered for direct access and search indexing. A small shared script may handle mobile disclosure polish and active anchor state, but links and article content must remain usable if JavaScript fails.

All direct actions use real destinations:

- Support and policy actions: `mailto:support@honeysleep.com` with a specific subject
- Concierge: `support.html#concierge`
- International availability: the existing support-footer waitlist form

Update localization keys for every new or changed visible string so English and Chinese views retain the same information hierarchy.

## Accessibility and responsive behavior

- Preserve the existing skip link, header keyboard behavior, and semantic landmarks
- Use `aria-current="page"` in the guide navigation
- Maintain visible cyan focus indicators
- Keep touch targets at least 44 px on mobile
- Avoid horizontal overflow at 320 px and wider
- Sidebar remains sticky only when viewport height permits; article content always scrolls normally
- Respect reduced-motion preferences; no content animation is required

## Verification

- Automated tests assert all four routes share the expected template and navigation
- Tests verify active-page state, valid cross-page links, preserved `#privacy` and `#hsa-fsa` anchors, and support actions
- Content assertions compare the key numbers and claims with `knowledge.json`
- Browser checks cover desktop and mobile layouts, mobile disclosure navigation, keyboard focus, internal anchors, and horizontal overflow
- Existing support search and concierge tests continue to pass

## Out of scope

- Live carrier tracking
- Account or order lookup
- Return authorization forms
- New support backend endpoints
- Changes to the underlying return, shipping, or warranty policies
