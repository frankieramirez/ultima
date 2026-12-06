'use client';

import {
  Tooltip as SdkTooltip,
  TooltipArrow as SdkArrow,
  TooltipContent as SdkContent,
  TooltipTrigger as SdkTrigger,
  type TooltipContentProps as SdkContentPosition,
  type TooltipProps as SdkTooltipProps,
} from '@ui-sdk/react/tooltip';
import * as stylex from '@stylexjs/stylex';
import { border, color, easing, font, motion, radius, shadow, space, text, z } from '@ultima/tokens/tokens.stylex';
import type { PartProps } from '@ultima/ui/lib/component';
import { createContext, use, type ComponentProps, type ReactNode } from 'react';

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

/**
 * UI SDK has one content part that positions itself in the top layer, where Base UI split a
 * Portal, a Positioner and a Popup. These shims keep Ultima's parts: Portal and Viewport render
 * their children, the Positioner hands its placement props to the Popup, and the Provider hands
 * its delays to each Root, since UI SDK groups tooltips without a provider.
 */
type Delays = { delay?: number; closeDelay?: number };
const DelayContext = createContext<Delays>({});
const PositionContext = createContext<SdkContentPosition>({});

type TooltipProviderProps = Delays & { children?: ReactNode };
type TooltipRootProps = SdkTooltipProps;
type TooltipTriggerProps = PartProps<ComponentProps<typeof SdkTrigger>> & { 'aria-label': string };
type TooltipPositionerProps = SdkContentPosition & { children?: ReactNode; style?: PartProps<object>['style'] };
type TooltipPopupProps = PartProps<Omit<ComponentProps<typeof SdkContent>, keyof SdkContentPosition>>;
type TooltipArrowProps = PartProps<ComponentProps<typeof SdkArrow>>;
type TooltipShortcutProps = PartProps<ComponentProps<'span'>>;

function Provider({ children, ...delays }: TooltipProviderProps) {
  return <DelayContext value={delays}>{children}</DelayContext>;
}

function Root(props: TooltipRootProps) {
  return <SdkTooltip {...use(DelayContext)} {...props} />;
}

function Trigger({ style, ...props }: TooltipTriggerProps) {
  return <SdkTrigger {...props} {...stylex.props(style)} />;
}

function Portal({ children }: { children?: ReactNode }) {
  return children;
}

function Positioner({ children, style: _style, ...position }: TooltipPositionerProps) {
  return <PositionContext value={position}>{children}</PositionContext>;
}

function Popup({ style, ...props }: TooltipPopupProps) {
  return <SdkContent {...use(PositionContext)} {...props} {...stylex.props(styles.popup, style)} />;
}

function Arrow({ style, ...props }: TooltipArrowProps) {
  return <SdkArrow {...props} {...stylex.props(styles.arrow, style)} />;
}

/** The keys that run the trigger's action, as text: `Search <Tooltip.Shortcut>⌘K</Tooltip.Shortcut>`. */
function Shortcut({ style, ...props }: TooltipShortcutProps) {
  return <span {...props} {...stylex.props(styles.shortcut, style)} />;
}

function Viewport({ children }: { children?: ReactNode }) {
  return children;
}

const Tooltip = {
  Provider,
  Root,
  Trigger,
  Portal,
  Positioner,
  Popup,
  Arrow,
  Shortcut,
  Viewport,
};

export { Tooltip, type TooltipTriggerProps, type TooltipPositionerProps, type TooltipPopupProps, type TooltipArrowProps, type TooltipShortcutProps };
