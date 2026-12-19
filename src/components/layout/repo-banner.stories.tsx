import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { REPO_URL } from "#/config";

import { RepoBanner } from "./repo-banner";

const meta = {
  component: RepoBanner,
  parameters: { bleed: true },
} satisfies Meta<typeof RepoBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Shown: Story = {
  args: { show: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: /github/i })).toHaveAttribute("href", REPO_URL);
  },
};

export const Hidden: Story = {
  args: { show: false },
  // Renders nothing, so there is no screenshot to take.
  parameters: { screenshot: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("link")).toBeNull();
  },
};
