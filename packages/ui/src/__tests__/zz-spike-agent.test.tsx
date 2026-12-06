// Spike only (UI SDK evaluation): an agent drives Ultima's StyleX-styled Tabs and Tooltip
// through UI SDK's bridge, with no Ultima code written for it.
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { createAgent } from '@ui-sdk/react/agent';
import { Tabs, Tooltip } from '@ultima/ui';

test('the agent bridge reads and drives Ultima Tabs and Tooltip', async () => {
  const agent = createAgent();
  const screen = await render(
    <>
      <Tabs.Root defaultValue="tokens">
        <Tabs.List aria-label="Docs sections">
          <Tabs.Tab value="tokens">Tokens</Tabs.Tab>
          <Tabs.Tab value="themes">Themes</Tabs.Tab>
          <Tabs.Indicator />
        </Tabs.List>
        <Tabs.Panel value="tokens">The token scales</Tabs.Panel>
        <Tabs.Panel value="themes">The two themes</Tabs.Panel>
      </Tabs.Root>
      <Tooltip.Root>
        <Tooltip.Trigger aria-label="Copy link">Copy</Tooltip.Trigger>
        <Tooltip.Popup>Copy link</Tooltip.Popup>
      </Tooltip.Root>
    </>,
  );
  await expect.element(screen.getByRole('tabpanel')).toHaveTextContent('The token scales');
  const snapshot = agent.snapshot();
  console.log('SNAPSHOT', JSON.stringify(snapshot, null, 1));
  const result = await agent.act({ steps: [{ ref: 'Docs sections', action: 'select', args: ['themes'] }] });
  console.log('ACT', JSON.stringify(result));
  await expect.element(screen.getByRole('tabpanel')).toHaveTextContent('The two themes');
  console.log('AFTER', JSON.stringify(agent.snapshot()));
});
