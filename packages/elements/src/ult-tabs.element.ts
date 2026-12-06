import * as stylex from '@stylexjs/stylex';
import { border, color, easing, font, motion, radius, shadow, space, text } from '@ultima/tokens/tokens.stylex';
import { tabs as tabsPrimitive } from '@ui-sdk/core/tabs';
import { createParts } from '@ui-sdk/web';

const HOVER = '@media (hover: hover)';

const styles = stylex.create({
  root: {
    boxSizing: 'border-box',
    color: color['--ult-color-text'],
    fontFamily: font['--ult-font-sans'],
    margin: 0,
  },
  list: {
    display: 'flex',
    flexDirection: { default: 'row', ':is([data-orientation="vertical"])': 'column' },
    position: 'relative',
  },
  tab: {
    alignItems: 'center',
    appearance: 'none',
    backgroundColor: 'transparent',
    borderStyle: 'none',
    boxSizing: 'border-box',
    // Hover lifts a resting tab to the active ink, only on devices that hover; a disabled tab
    // takes the disabled ink instead of fading.
    color: {
      default: color['--ult-color-text-muted'],
      ':is([data-selected])': color['--ult-color-text'],
      ':is([data-disabled])': color['--ult-color-text-disabled'],
      [HOVER]: { ':hover:not([data-disabled])': color['--ult-color-text'] },
    },
    cursor: { default: 'pointer', ':is([data-disabled])': 'default' },
    display: 'inline-flex',
    flexShrink: 0,
    fontFamily: font['--ult-font-sans'],
    fontSize: text['--ult-text-4'],
    fontWeight: font['--ult-font-weight-medium'],
    gap: space['--ult-space-4'],
    justifyContent: 'center',
    lineHeight: font['--ult-font-leading-none'],
    margin: 0,
    paddingBlock: 0,
    position: 'relative',
    touchAction: 'manipulation',
    transitionDuration: motion['--ult-motion-fast'],
    transitionProperty: 'color',
    transitionTimingFunction: easing.standard,
    userSelect: 'none',
    whiteSpace: 'nowrap',
    zIndex: 1,
    WebkitTapHighlightColor: 'transparent',
    ':focus-visible': {
      outline: `${border.focus} solid ${color['--ult-color-border-focus']}`,
      outlineOffset: border.focusOffset,
    },
  },
  // UI SDK leaves the indicator's variables unset until it has measured, and marks the first
  // placement with data-activation-direction="none" so it does not slide in from the corner.
  indicator: {
    position: 'absolute',
    visibility: { default: 'hidden', ':is([data-visible])': 'visible' },
    transitionDuration: { default: motion['--ult-motion-fast'], ':is([data-activation-direction="none"])': '0s' },
    transitionProperty: 'inset-block-start, inset-inline-start, width, height',
    transitionTimingFunction: easing.standard,
  },
  panel: {
    paddingBlockStart: space['--ult-space-6'],
  },
});

const lists = stylex.create({
  underline: {
    borderBlockEndColor: color['--ult-color-border'],
    borderBlockEndStyle: 'solid',
    borderBlockEndWidth: border.fine,
    gap: space['--ult-space-4'],
  },
  segmented: {
    backgroundColor: color['--ult-color-surface-sunken'],
    borderRadius: radius['--ult-radius-md'],
    gap: space['--ult-space-1'],
    padding: space['--ult-space-1'],
  },
});

// An underline tab stands at the md control height; a segmented tab fills the sm height less the
// list's inset, so the list is 32px and the tab's corner nests in it (4 + 2 = 6).
const tabs = stylex.create({
  underline: {
    borderRadius: radius['--ult-radius-md'],
    minBlockSize: space['--ult-space-10'],
    paddingInline: space['--ult-space-4'],
  },
  segmented: {
    borderRadius: radius['--ult-radius-sm'],
    minBlockSize: `calc(${space['--ult-space-9']} - 2 * ${space['--ult-space-1']})`,
    paddingInline: space['--ult-space-5'],
  },
});

const indicators = stylex.create({
  underline: {
    backgroundColor: color['--ult-color-accent'],
    height: border.focus,
    // Lies over the list's hairline rather than above it.
    insetBlockEnd: `calc(var(--active-tab-bottom) - ${border.fine})`,
    insetInlineStart: 'var(--active-tab-left)',
    width: 'var(--active-tab-width)',
  },
  segmented: {
    backgroundColor: color['--ult-color-surface-raised'],
    borderColor: color['--ult-color-border'],
    borderRadius: radius['--ult-radius-sm'],
    borderStyle: 'solid',
    borderWidth: border.fine,
    boxShadow: shadow['--ult-shadow-xs'],
    boxSizing: 'border-box',
    height: 'var(--active-tab-height)',
    insetBlockStart: 'var(--active-tab-top)',
    insetInlineStart: 'var(--active-tab-left)',
    width: 'var(--active-tab-width)',
    zIndex: 0,
  },
});

const VARIANTS = ['underline', 'segmented'] as const;
const ORIENTATIONS = ['horizontal', 'vertical'] as const;
const DIRECTIONS = ['ltr', 'rtl'] as const;
type Variant = (typeof VARIANTS)[number];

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

function variantOf(host: Element): Variant {
  const value = host.closest('ult-tabs')?.getAttribute('variant');
  return VARIANTS.includes(value as Variant) ? (value as Variant) : 'underline';
}

const CLASSES: Record<string, (variant: Variant) => string> = {
  root: () => mergeStyles(styles.root),
  list: (variant) => mergeStyles(styles.list, lists[variant]),
  tab: (variant) => mergeStyles(styles.tab, tabs[variant]),
  panel: () => mergeStyles(styles.panel),
  indicator: (variant) => mergeStyles(styles.indicator, indicators[variant]),
};

/**
 * Ultima's element grammar: the author writes only hosts, and each host builds one inner
 * element named by `part`, which carries the StyleX classes. UI SDK binds each slot to that
 * inner element through `target`, the hook its own wrapped-button parts use.
 */
function inner(tag: string, mark: (el: HTMLElement) => void) {
  return (host: HTMLElement): HTMLElement => {
    const existing = host.querySelector(':scope > [part]');
    if (existing instanceof HTMLElement) return existing;
    const el = host.ownerDocument.createElement(tag);
    mark(el);
    const part = el.getAttribute('part') ?? '';
    if (el instanceof HTMLButtonElement) el.type = 'button';
    el.className = CLASSES[part]!(variantOf(host));
    el.append(...host.childNodes);
    host.append(el);
    // Children added later, like a tab appended after connection, belong inside too.
    new MutationObserver(() => {
      for (const child of Array.from(host.childNodes)) if (child !== el) el.append(child);
    }).observe(host, { childList: true });
    return el;
  };
}

function restyle(root: Element): void {
  const variant = variantOf(root);
  for (const el of root.querySelectorAll<HTMLElement>('[part]')) {
    if (el.parentElement?.closest('ult-tabs') !== root) continue;
    const classes = CLASSES[el.getAttribute('part') ?? ''];
    if (classes) el.className = classes(variant);
  }
}

// Ultima's list carries the accessible name, and Base UI's manual activation is the default.
function rootTarget(host: HTMLElement): HTMLElement {
  if (!host.hasAttribute('activation')) host.setAttribute('activation', 'manual');
  const orientation = host.getAttribute('orientation');
  if (orientation !== null && !ORIENTATIONS.includes(orientation as never)) host.setAttribute('orientation', 'horizontal');
  const dir = host.getAttribute('dir');
  if (dir !== null && !DIRECTIONS.includes(dir as never)) host.removeAttribute('dir');
  const el = inner('div', (el) => el.setAttribute('part', 'root'))(host);
  new MutationObserver(() => restyle(host)).observe(host, { attributes: true, attributeFilter: ['variant'] });
  return el;
}

function listTarget(host: HTMLElement): HTMLElement {
  // The list carries the activation and loop attributes in Ultima's grammar; UI SDK reads both
  // from the root, so the list hands them up.
  const root = host.closest('ult-tabs');
  if (root && host.hasAttribute('activate-on-focus')) root.setAttribute('activation', 'automatic');
  if (root && host.getAttribute('loop-focus') === 'false') root.setAttribute('loop', 'false');
  const el = inner('div', (el) => el.setAttribute('part', 'list'))(host);
  const forward = () => {
    for (const name of ['aria-label', 'aria-labelledby']) {
      const value = host.getAttribute(name);
      if (value === null) el.removeAttribute(name);
      else el.setAttribute(name, value);
    }
  };
  forward();
  new MutationObserver(forward).observe(host, { attributes: true, attributeFilter: ['aria-label', 'aria-labelledby'] });
  return el;
}

const parts = createParts(tabsPrimitive, {
  root: {
    tag: 'ult-tabs',
    display: 'block',
    target: rootTarget,
    defaults: { loop: true },
    // As in UI SDK's own <ui-tabs>: `value` is live, so it selects without controlling.
    state: {
      value: {
        get: (api) => api.getValue(),
        set: (api, value: string | null) => api.setValue(value),
      },
    },
    api: ['getValue', 'setValue', 'select', 'focus'],
  },
  list: { tag: 'ult-tabs-list', display: 'contents', target: listTarget },
  tab: {
    tag: 'ult-tabs-tab',
    display: 'contents',
    target: inner('button', (el) => el.setAttribute('part', 'tab')),
    render: (el) => el.setAttribute('role', 'none'),
  },
  indicator: { tag: 'ult-tabs-indicator', display: 'contents', target: inner('div', (el) => el.setAttribute('part', 'indicator')) },
  // Kept mounted, as Base UI's are, so every tab's aria-controls has a panel to name.
  panel: {
    tag: 'ult-tabs-panel',
    display: 'contents',
    target: inner('div', (el) => el.setAttribute('part', 'panel')),
    render: (el) => el.setAttribute('keep-mounted', ''),
  },
});

// createParts registers every tag above. These guards are no-ops at runtime; they keep the tags
// visible to the catalogue model, which reads customElements.define calls from source.
if (!customElements.get('ult-tabs')) customElements.define('ult-tabs', parts.Root!);
if (!customElements.get('ult-tabs-list')) customElements.define('ult-tabs-list', parts.List!);
if (!customElements.get('ult-tabs-tab')) customElements.define('ult-tabs-tab', parts.Tab!);
if (!customElements.get('ult-tabs-panel')) customElements.define('ult-tabs-panel', parts.Panel!);
if (!customElements.get('ult-tabs-indicator')) customElements.define('ult-tabs-indicator', parts.Indicator!);
