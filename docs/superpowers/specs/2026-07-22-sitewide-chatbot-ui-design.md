# Sitewide chatbot UI redesign

## Objective

Redesign the existing Groq-powered HoneySleep chatbot as one shared support experience with two page-specific presentations:

- An embedded Option A concierge in the Support hero.
- A compact Option C launcher and panel on every other active public page.

The redesign changes the interface and client-side organization only. The `/api/chat` endpoint, provider selection, knowledge lookup, response contract, and support content remain unchanged.

## Scope

The floating launcher appears on the active site pages served from the project root, including the landing, product, blog, article, about, policy, shipping, returns, warranty, and 404 pages. Backup files, generated output, and the Support hub itself are excluded.

The Support hub keeps chat visible inside its hero and does not render a floating launcher. There must never be two chatbot entry points on the same page.

## Shared architecture

- Add one shared `chat-widget.js` module that owns markup creation, event binding, requests, message rendering, focus management, and widget state.
- Keep shared visual rules in `styles.css` and use modifier classes for embedded and floating modes.
- The module detects the Support hub's embedded chat root and binds to it. On other pages, it injects the launcher and closed panel markup at the end of `body`.
- Each active HTML page loads the shared module with `defer`; the existing inline Support chat implementation is removed after its behavior is transferred.
- Each page visit starts a fresh conversation. Cross-page transcript persistence and multi-turn server context are out of scope because they would change the current chat behavior and API contract.

## Embedded Support experience

The Support hero uses the approved Option A direction: a wide, structured concierge panel integrated beneath the hero copy.

- A compact status row identifies `HoneySleep concierge` and shows availability without using an avatar or decorative gradient.
- The welcome prompt asks what the visitor needs help solving.
- Four quick routes are presented as two-column action rows on desktop and a single column on narrow screens: setup, orders, returns, and warranty.
- The composer sits at the bottom of the panel with a clear text field and icon-only send button.
- Once a conversation starts, quick routes collapse and the same panel becomes the transcript surface.
- Assistant responses use restrained message rows; user responses use the existing cyan accent without oversized bubble styling.

## Floating sitewide experience

Every active public page except the Support hub receives a circular bottom-right launcher containing a familiar chat icon.

- The launcher is small enough to remain secondary to page content and uses the HoneySleep cyan accent for recognition.
- Pointer hover reveals an adjacent `Ask HoneySleep` label and a subtle visual highlight. Hover never opens the panel.
- Click, tap, Enter, or Space opens the panel. The launcher changes to a close icon while open.
- The panel opens above the launcher, follows the approved Option C structure, and includes a compact title bar, status, transcript, initial quick prompts, and composer.
- Clicking the close control, pressing Escape, or clicking outside the panel collapses it without clearing the current page's transcript.
- The widget must not cover the standardized bottom ribbon or primary page actions. Its bottom offset accounts for the ribbon and mobile safe-area inset.

## Visual system

- Reuse the Support page's off-black, warm-white, muted gray, cyan, and copper tokens.
- Use the existing site font stack and square-to-subtle corner radii; only the launcher is circular.
- Avoid glass-heavy surfaces, decorative gradients, floating orbs, and generic oversized chat bubbles.
- Use thin rules, quiet fills, and compact typography so the assistant feels like a HoneySleep service surface rather than a third-party plugin.
- Use one consistent icon set already available in the project or simple familiar symbols if no icon library is installed. Do not add a dependency for this redesign.
- Motion is limited to opacity and transform transitions of 180-240ms and is disabled under `prefers-reduced-motion`.

## States and data flow

1. The user opens the floating panel or uses the always-visible embedded panel.
2. A quick route submits its associated question, or the user types a question and submits it.
3. The client appends the user message, disables submission, and renders an accessible typing state.
4. The client posts `{ message }` to `/api/chat` exactly as it does today.
5. A successful `{ reply }` response replaces the typing state with an assistant message.
6. A failed request renders the existing direct fallback that points to `support@honeysleep.com`, then re-enables the composer.

Message text is inserted as text content rather than trusted HTML. Empty submissions and repeat submissions while waiting are ignored.

## Accessibility and responsive behavior

- The launcher exposes `aria-expanded`, `aria-controls`, and an accurate open/close label.
- Opening the panel moves focus to the composer; closing it returns focus to the launcher.
- Escape closes the floating panel, and keyboard users can reach every quick route and control.
- Transcript updates use a polite live region, while the typing state does not repeatedly announce.
- Visible focus styles use the existing Support accent and remain clear against dark surfaces.
- At narrow widths, the floating panel uses the viewport gutter rather than a fixed desktop width and remains above safe-area and ribbon controls.
- The embedded panel stacks its quick routes and keeps all text, messages, and controls within the viewport at 390px.

## Testing

- Extend `support.test.js` or add a focused widget test to verify the embedded root, shared script, quick routes, accessible labels, and absence of a floating launcher on the Support hub.
- Add static coverage confirming every active public HTML page loads the shared widget module exactly once.
- Test request success, empty input, double submission prevention, fallback errors, open/close controls, Escape behavior, and focus return.
- Use browser verification at desktop and mobile widths on the Support hub plus representative landing, product, article, and policy pages.
- Confirm the launcher and panel do not overlap the bottom ribbon, navigation, page CTAs, or mobile browser-safe area.
- Run the existing test suite and preserve all current support, waitlist, navigation, and footer behavior.

## Acceptance criteria

- The Support hub shows only the embedded Option A concierge.
- Every other active public page shows the closed circular launcher and no embedded panel.
- Hover reveals only the launcher label; click or tap opens the panel.
- The same shared client module powers both presentations and continues to call `/api/chat` with `{ message }`.
- No smart quotes remain in chatbot HTML attributes, and all chatbot selectors resolve correctly.
- The interface is usable by pointer, touch, and keyboard at desktop and mobile widths.
- Existing tests and new widget coverage pass without changes to the Groq API integration.
