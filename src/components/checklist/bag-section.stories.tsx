import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { Accordion } from "#/components/ui/accordion";
import { bag1, bag2, bag3, elements, progress } from "#/test/story-data";

import { BagSection } from "./bag-section";

const meta = {
  component: BagSection,
  args: {
    bag: bag1,
    elements,
    state: progress,
    onHave: fn(),
    onComplete: fn(),
    onNext: fn(),
    pendingJump: null,
    onJumped: fn(),
  },
  decorators: [
    (Story, { parameters }) => (
      <Accordion type="multiple" defaultValue={parameters.open ? [parameters.open] : []}>
        <Story />
      </Accordion>
    ),
  ],
} satisfies Meta<typeof BagSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NotStarted: Story = { args: { bag: bag3 } };

export const InProgress: Story = { args: { bag: bag1 } };

export const Complete: Story = { args: { bag: bag2 } };

export const Missing: Story = {
  args: {
    bag: bag1,
    state: {
      ...progress,
      "0:3": { have: "1", complete: true },
      "0:4": { have: "10", complete: false },
    },
  },
};

export const Open: Story = {
  args: { bag: bag1 },
  parameters: { open: "Bag 1" },
};

/** Clicking the header opens the bag. */
export const Opening: Story = {
  args: { bag: bag1 },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /bag 1/i }));
    await expect(await canvas.findByRole("button", { name: "Next Bag" })).toBeVisible();
  },
};
