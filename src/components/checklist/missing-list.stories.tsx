import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { bags, elements, progress } from "#/test/story-data";

import { MissingList } from "./missing-list";

const meta = {
  component: MissingList,
  args: { bags, elements, state: progress, onShow: fn() },
} satisfies Meta<typeof MissingList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NothingMissing: Story = { args: { state: {} } };

export const OneMissing: Story = {};

export const SeveralMissing: Story = {
  args: {
    state: {
      ...progress,
      "0:4": { have: "9", complete: false },
      "2:1": { have: "0", complete: false },
    },
  },
};

export const WithoutComponentNumbers: Story = { args: { elements: undefined } };

export const ShowInBag: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /show in bag: 3001/i }));
    await expect(args.onShow).toHaveBeenCalledWith(expect.objectContaining({ itemId: "3001" }));
  },
};
