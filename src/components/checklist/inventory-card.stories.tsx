import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { InventoryCard } from "./inventory-card";

const meta = {
  component: InventoryCard,
  args: {
    fileName: "lego-21318.bsx",
    error: null,
    bagCount: 3,
    totalPieces: 28,
    onFile: fn(),
    setNum: "21318-1",
    lookup: { status: "done", setNum: "21318-1" },
    matched: { found: 7, total: 8 },
    onSetNumChange: fn(),
    onLookup: fn(),
    onClear: fn(),
  },
} satisfies Meta<typeof InventoryCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  args: { fileName: null, bagCount: 0, totalPieces: 0, setNum: "", lookup: { status: "idle" } },
};

export const Loaded: Story = {};

export const Clear: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Clear file" }));
    await expect(args.onClear).toHaveBeenCalled();
  },
};
