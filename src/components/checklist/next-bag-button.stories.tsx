import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { NextBagButton } from "./next-bag-button";

const meta = {
  component: NextBagButton,
  parameters: { fit: true },
  args: { onClick: fn() },
} satisfies Meta<typeof NextBagButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Next Bag" }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};
