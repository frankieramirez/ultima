# UI SDK spike: Tabs and Tooltip in both targets

Date: 2026-12-06. Branch only; not for merge. Versions: `@ui-sdk/react` and `@ui-sdk/core` 0.1.0-beta.24, `@ui-sdk/web` 0.1.0-beta.23, against `@base-ui/react` 1.8.0 and `@zag-js/*` 1.44.0.

The question: can UI SDK replace Base UI (React) and Zag (elements) as one primitive vocabulary, with the existing StyleX tables, tests and element grammar intact?

## What was ported

| Part | Before | After | Existing tests, unchanged |
| --- | --- | --- | --- |
| React Tabs | Base UI | `@ui-sdk/react/tabs` | 10 of 12; 12 of 12 after renaming `data-active` to `data-selected` |
| React Tooltip | Base UI | `@ui-sdk/react/tooltip` with shims | 12 of 13 |
| `ult-tabs` | Zag vanilla, 500 lines | `@ui-sdk/web` `createParts`, 260 lines | 21 of 24; 22 after the attribute rename |
| `ult-tooltip` | Zag vanilla, 347 lines | `@ui-sdk/web` `createParts`, 180 lines | 9 of 19 |
| Parity gate | Base UI-to-Zag state map | identity map | passes |

Full ui suite: 1023 of 1025 (the other failure, Field's wrapping label, fails on main in this container too). Full elements suite: 215 of 227, the 12 listed below.

## Findings

1. **One vocabulary is real.** Tabs in both targets now style off the same `data-selected`, `data-orientation`, `data-activation-direction` and `--active-tab-*` names. The element no longer mirrors `data-active`, remaps Zag's `--left/--top` variables, patches `aria-controls`, drives `data-starting-style` and `data-ending-style` itself, or mirrors `data-side` onto the arrow. The parity state map collapses to identity.
2. **Tooltip's public API does not map one to one.** UI SDK has one content part in the top layer where Base UI has Portal, Positioner, Popup and Viewport, and no Provider. Shims keep Ultima's parts, but `check:architecture` flags five of them (ULT-API-001/002: no `style` slot). A real port would either break the Tooltip API for consumers or carry permanent shims.
3. **UI SDK bug, first Tab press.** The modality tracker in `foundation/kernel/modality.js` starts as `pointer` and installs its `keydown` listener lazily, the first time a component asks (`isFocusFromKeyboard` at focus time). On a page whose only UI SDK parts are tooltips, the first Tab keydown is missed, so focusing a tooltip trigger with the first Tab does not open it. Reproduced with a plain `@ui-sdk/react` Tooltip. This is the one React test that fails.
4. **Contract changes, not bugs:** a horizontal tab list omits `aria-orientation` (implicit default); disabled tabs stay reachable with arrow keys (APG allows either); a tooltip's content is in the page from the start, so the trigger always carries `aria-describedby`, not only while open; a tooltip does not close when the page scrolls. The underline indicator sits 1px lower because `--active-tab-bottom` is measured from a different edge; it needs a 1px recalibration.
5. **Behavior otherwise matches.** Keyboard navigation, manual and automatic activation, hover and focus opening, Escape, touch never opening, the open attribute, arrow placement, exit animation, the shortcut's paint, axe in both themes, and disconnect and remount all pass. Before/after screenshots differ in 0.36% of pixels (the indicator offset and subpixel text).
6. **Elements get much heavier.** Gzipped: `ult-tabs` 17.0 KB to 31.9 KB (budget 18), `ult-tooltip` 25.9 KB to 45.6 KB (budget 26), `ultima.js` 39.6 KB to 63.0 KB (budget 40). React library cost for the pair: 41.2 KB to 47.9 KB. The agent bridge adds about 22 KB on top.
7. **The agent bridge works with no Ultima code.** `createAgent().snapshot()` lists Ultima's Tabs (label, value, items) and Tooltip (label, open), and `act` selects a tab by its list label.
8. **Tooling coupling.** The catalogue model reads `customElements.define` calls and enum tables from source, so `createParts` registrations need no-op define guards. `check:architecture` reports 13 blocking findings: 7 import-policy (UI SDK is not an allowed primitive), 5 shim API, and 1 raw `0s` duration (twice).

## Verdict

The one-vocabulary win and the agent bridge are real and cheap to get at the code level. The costs are the element bundle budgets (roughly 1.8x), a Tooltip API break or permanent shims, and a beta with a real keyboard bug. The full-move triggers from the evaluation stand: wait for 1.0, a fix for the first-Tab bug, and element bundles within budget.
