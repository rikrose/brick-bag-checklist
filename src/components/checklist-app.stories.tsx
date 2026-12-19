import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { useState } from "react";

import { saveChecklist } from "#/lib/storage";
import { bsx, elements, memoryStorage, progress } from "#/test/story-data";

import { ChecklistApp } from "./checklist-app";

/** Storage holding a previously opened inventory, so the app reopens it on mount. */
function savedStorage(): Storage {
  const storage = memoryStorage();
  saveChecklist(storage, "lego-21318.bsx", {
    xml: bsx,
    state: progress,
    setNum: "21318-1",
    elements,
  });
  return storage;
}

const meta = {
  component: ChecklistApp,
  parameters: { bleed: true },
  globals: { viewport: { value: "desktopPage" } },
  args: { lookupElements: async () => elements },
} satisfies Meta<typeof ChecklistApp>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = { args: { storage: null } };

export const Reopened: Story = {
  render: function Render(args) {
    const [storage] = useState(savedStorage);
    return <ChecklistApp {...args} storage={storage} />;
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole("button", { name: /^bag 1/i }));
    await expect(await canvas.findByRole("button", { name: "Next Bag" })).toBeVisible();
  },
};

export const ReopenedMobile: Story = {
  ...Reopened,
  globals: { viewport: { value: "mobilePage" } },
};
