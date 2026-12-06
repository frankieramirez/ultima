// Spike only: the same Tabs and Tooltip fixture, shot on Base UI (main) and on UI SDK (this branch).
import { page } from 'vitest/browser';
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { Tabs, Tooltip } from '@ultima/ui';
import { themeDocument, themes } from './axe';

const OUT = '../../.spike-shots';
const LABEL = import.meta.env.VITE_SPIKE_LABEL ?? 'after';

function Fixture() {
  return (
    <div data-testid="frame" style={{ display: 'grid', gap: 36, padding: 32, width: 560, fontSize: 14 }}>
      <Tabs.Root defaultValue="tokens">
        <Tabs.List aria-label="Underline">
          <Tabs.Tab value="tokens">Tokens</Tabs.Tab>
          <Tabs.Tab value="themes">Themes</Tabs.Tab>
          <Tabs.Tab value="blocks">Blocks</Tabs.Tab>
          <Tabs.Tab value="off" disabled>Disabled</Tabs.Tab>
          <Tabs.Indicator />
        </Tabs.List>
        <Tabs.Panel value="tokens">The token scales, one per role.</Tabs.Panel>
        <Tabs.Panel value="themes">Two stock themes.</Tabs.Panel>
      </Tabs.Root>
      <Tabs.Root variant="segmented" defaultValue="week">
        <Tabs.List aria-label="Segmented">
          <Tabs.Tab value="day">Day</Tabs.Tab>
          <Tabs.Tab value="week">Week</Tabs.Tab>
          <Tabs.Tab value="month">Month</Tabs.Tab>
          <Tabs.Indicator />
        </Tabs.List>
        <Tabs.Panel value="week">1,024 visitors this week.</Tabs.Panel>
      </Tabs.Root>
      <div style={{ paddingBlockStart: 56 }}>
        <Tooltip.Provider delay={0}>
          <Tooltip.Root defaultOpen>
            <Tooltip.Trigger aria-label="Search" render={<button type="button" />}>Search</Tooltip.Trigger>
            <Tooltip.Portal>
              <Tooltip.Positioner sideOffset={8}>
                <Tooltip.Popup>
                  <Tooltip.Arrow />
                  <Tooltip.Viewport>Search docs<Tooltip.Shortcut>⌘K</Tooltip.Shortcut></Tooltip.Viewport>
                </Tooltip.Popup>
              </Tooltip.Positioner>
            </Tooltip.Portal>
          </Tooltip.Root>
        </Tooltip.Provider>
      </div>
    </div>
  );
}

for (const mode of themes) {
  test(`shot ${mode.name}`, async () => {
    themeDocument(mode);
    const screen = await render(<Fixture />);
    await expect.element(screen.getByRole('tooltip')).toBeVisible();
    await new Promise((r) => setTimeout(r, 400));
    await page.screenshot({ path: `${OUT}/${LABEL}-${mode.name}.png`, element: screen.getByTestId('frame') });
  });
}
