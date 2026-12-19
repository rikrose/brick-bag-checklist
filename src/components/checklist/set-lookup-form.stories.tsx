import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn } from "storybook/test";

import { SetLookupForm } from "./set-lookup-form";

const meta = {
  component: SetLookupForm,
  args: {
    setNum: "21318-1",
    lookup: { status: "idle" },
    matched: { found: 0, total: 0 },
    onSetNumChange: fn(),
    onLookup: fn(),
  },
} satisfies Meta<typeof SetLookupForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Idle: Story = { args: { setNum: "" } };

export const Loading: Story = { args: { lookup: { status: "loading", setNum: "21318-1" } } };

export const Done: Story = {
  args: { lookup: { status: "done", setNum: "21318-1" }, matched: { found: 212, total: 230 } },
};

export const Failed: Story = {
  args: { lookup: { status: "error", message: "Set 99999-1 not found on Rebrickable." } },
};

export const Submit: Story = {
  args: { setNum: "  21318-1 " },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Look up" }));
    await expect(args.onLookup).toHaveBeenCalledWith("21318-1");
  },
};
