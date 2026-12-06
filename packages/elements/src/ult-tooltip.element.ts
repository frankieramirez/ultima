import { tooltip as tooltipPrimitive } from '@ui-sdk/core/tooltip';
import { createParts } from '@ui-sdk/web';
import * as stylex from '@stylexjs/stylex';
import {
  border,
  color,
  easing,
  font,
  motion,
  radius,
  shadow,
  space,
  text,
  z,
} from '@ultima/tokens/tokens.stylex';

const UP = ':is([data-side="bottom"])';
const DOWN = ':is([data-side="top"])';
// The `dir` attribute rather than `:dir()`, which the CSS pipeline lowers to language matching.
const RIGHTWARD = ':is([data-side="left"], [data-side="inline-start"]:not([dir="rtl"] *), [data-side="inline-end"]:is([dir="rtl"] *))';
const LEFTWARD = ':is([data-side="right"], [data-side="inline-end"]:not([dir="rtl"] *), [data-side="inline-start"]:is([dir="rtl"] *))';

const styles = stylex.create({
  popup: {
    backgroundColor: color['--ult-color-surface-raised'],
    borderColor: color['--ult-color-border'],
    borderRadius: radius['--ult-radius-sm'],
    borderStyle: 'solid',
    borderWidth: border.fine,
    boxShadow: shadow['--ult-shadow-sm'],
    boxSizing: 'border-box',
    color: color['--ult-color-text'],
    fontFamily: font['--ult-font-sans'],
    fontSize: text['--ult-text-2'],
    lineHeight: font['--ult-font-leading-snug'],
    margin: 0,
    maxWidth: `calc(${space['--ult-space-12']} * 5)`,
    opacity: {
      default: 1,
      ':is([data-starting-style])': 0,
      ':is([data-ending-style])': 0,
    },
    outline: { default: 'none', ':focus': 'none', ':focus-visible': 'none' },
    outlineWidth: { default: 0, ':focus': 0, ':focus-visible': 0 },
    paddingBlock: space['--ult-space-2'],
    paddingInline: space['--ult-space-3'],
    transform: {
      default: 'none',
      ':is([data-starting-style])': 'scale(0.96)',
      ':is([data-ending-style])': 'scale(0.96)',
    },
    transformOrigin: 'var(--transform-origin)',
    transitionDuration: motion['--ult-motion-fast'],
    transitionProperty: 'opacity, transform',
    transitionTimingFunction: { default: easing.enter, ':is([data-ending-style])': easing.exit },
    zIndex: z.popup,
  },
  /**
   * The keys that run the trigger's action, after the label: the subtle ink, and the wide tracking
   * that capitals and modifier glyphs take, so they read as keys rather than as a word.
   */
  shortcut: {
    color: color['--ult-color-text-subtle'],
    fontFamily: font['--ult-font-sans'],
    fontSize: text['--ult-text-2'],
    letterSpacing: font['--ult-font-tracking-wide'],
    lineHeight: font['--ult-font-leading-snug'],
    marginInlineStart: space['--ult-space-4'],
    whiteSpace: 'nowrap',
  },
  /**
   * A square turned 45deg, half outside the popup's edge on the side that faces the anchor.
   * UI SDK places only the cross axis; the side offset and the two outward hairlines are set
   * here, so the arrow continues the popup's border and covers it where they meet.
   */
  arrow: {
    backgroundColor: color['--ult-color-surface-raised'],
    borderBottomColor: { default: 'transparent', [DOWN]: color['--ult-color-border'], [LEFTWARD]: color['--ult-color-border'] },
    borderLeftColor: { default: 'transparent', [UP]: color['--ult-color-border'], [LEFTWARD]: color['--ult-color-border'] },
    borderRightColor: { default: 'transparent', [DOWN]: color['--ult-color-border'], [RIGHTWARD]: color['--ult-color-border'] },
    borderTopColor: { default: 'transparent', [UP]: color['--ult-color-border'], [RIGHTWARD]: color['--ult-color-border'] },
    borderStyle: 'solid',
    borderWidth: border.fine,
    bottom: { default: null, [DOWN]: `calc(-0.5 * ${space['--ult-space-4']})` },
    boxSizing: 'border-box',
    height: space['--ult-space-4'],
    left: { default: null, [LEFTWARD]: `calc(-0.5 * ${space['--ult-space-4']})` },
    right: { default: null, [RIGHTWARD]: `calc(-0.5 * ${space['--ult-space-4']})` },
    top: { default: null, [UP]: `calc(-0.5 * ${space['--ult-space-4']})` },
    transform: 'rotate(45deg)',
    width: space['--ult-space-4'],
  },
});

// Compiled style objects are { <propKey>: '<classes>', $$css: true }; merging is
// last-write-wins per propKey, which is what styleq does for class strings.
function mergeStyles(
  ...list: ReadonlyArray<Record<string, string | boolean> | undefined>
): string {
  const byKey: Record<string, string> = {};
  for (const entry of list) {
    if (!entry) continue;
    for (const key of Object.keys(entry)) {
      if (key === '$$css') continue;
      byKey[key] = entry[key] as string;
    }
  }
  return Object.values(byKey).join(' ');
}

/** Each host builds one inner element named by `part`; UI SDK binds the slot to it. */
function inner(tag: string, mark: (el: HTMLElement) => void, className: string) {
  return (host: HTMLElement): HTMLElement => {
    const existing = host.querySelector(':scope > [part]');
    if (existing instanceof HTMLElement) return existing;
    const el = host.ownerDocument.createElement(tag);
    mark(el);
    el.className = className;
    el.append(...host.childNodes);
    host.append(el);
    new MutationObserver(() => {
      for (const child of Array.from(host.childNodes)) if (child !== el) el.append(child);
    }).observe(host, { childList: true });
    return el;
  };
}

const parts = createParts(tooltipPrimitive, {
  root: {
    tag: 'ult-tooltip',
    display: 'contents',
    defaults: { closeOnPress: true },
    state: {
      open: {
        get: (api) => api.isOpen(),
        set: (api, open: boolean) => api.setOpen(!!open),
      },
    },
    api: ['isOpen', 'setOpen', 'open', 'close', 'toggle', 'focus'],
  },
  // The author writes the trigger's own button, as before.
  trigger: {
    tag: 'ult-tooltip-trigger',
    display: 'contents',
    target: (el) => el.querySelector('button, a[href]') ?? (el.firstElementChild as HTMLElement | null),
  },
  content: {
    tag: 'ult-tooltip-popup',
    display: 'contents',
    target: inner('div', (el) => el.setAttribute('part', 'popup'), mergeStyles(styles.popup)),
  },
  arrow: {
    tag: 'ult-tooltip-arrow',
    display: 'contents',
    target: inner('div', (el) => el.setAttribute('part', 'arrow'), mergeStyles(styles.arrow)),
  },
  shortcut: {
    tag: 'ult-tooltip-shortcut',
    display: 'contents',
    target: inner('span', (el) => el.setAttribute('part', 'shortcut'), mergeStyles(styles.shortcut)),
  },
});

/**
 * UI SDK's content positions itself in the top layer, so the positioner has no box of its own.
 * It stays in the grammar as a transparent wrapper, so existing markup keeps working.
 */
class UltTooltipPositioner extends HTMLElement {
  connectedCallback(): void {
    this.style.display = 'contents';
  }
}

// createParts registers the tags above; the guards are no-ops kept for the catalogue model.
if (!customElements.get('ult-tooltip')) customElements.define('ult-tooltip', parts.Root!);
if (!customElements.get('ult-tooltip-trigger')) customElements.define('ult-tooltip-trigger', parts.Trigger!);
if (!customElements.get('ult-tooltip-positioner'))
  customElements.define('ult-tooltip-positioner', UltTooltipPositioner);
if (!customElements.get('ult-tooltip-popup')) customElements.define('ult-tooltip-popup', parts.Content!);
if (!customElements.get('ult-tooltip-arrow')) customElements.define('ult-tooltip-arrow', parts.Arrow!);
if (!customElements.get('ult-tooltip-shortcut')) customElements.define('ult-tooltip-shortcut', parts.Shortcut!);
