import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";

import { bags, elements, progress } from "#/test/story-data";

import { BagList } from "./bag-list";

const meta = {
  component: BagList,
  args: {
    bags,
    elements,
    state: progress,
    openBags: [],
    onOpenBagsChange: fn(),
    onHave: fn(),
    onComplete: fn(),
    onNext: fn(),
    pendingJump: null,
    onJumped: fn(),
  },
} satisfies Meta<typeof BagList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};

export const OneOpen: Story = {
  args: { openBags: [bags[0].name] },
  globals: { viewport: { value: "desktopPage" } },
};
