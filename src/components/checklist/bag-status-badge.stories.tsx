import type { Meta, StoryObj } from "@storybook/react-vite";

import { BagStatusBadge } from "./bag-status-badge";

const meta = {
  component: BagStatusBadge,
  parameters: { fit: true },
  args: { bagName: "Bag 1" },
} satisfies Meta<typeof BagStatusBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NotStarted: Story = {
  args: { status: { kind: "not-started", checked: 0, total: 12, missing: 0 } },
};

export const InProgress: Story = {
  args: { status: { kind: "in-progress", checked: 5, total: 12, missing: 0 } },
};

export const Complete: Story = {
  args: { status: { kind: "complete", checked: 12, total: 12, missing: 0 } },
};

export const Missing: Story = {
  args: { status: { kind: "missing", checked: 12, total: 12, missing: 3 } },
};
