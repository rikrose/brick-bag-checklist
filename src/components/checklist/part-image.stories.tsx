import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { bag1 } from "#/test/story-data";

import { PartImage, PartImageSourceContext } from "./part-image";

const meta = {
  component: PartImage,
  parameters: { fit: true },
  args: { line: bag1.lines[0]! },
} satisfies Meta<typeof PartImage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** The image failed to load (BrickLink has no picture for this part/colour). */
export const NoImage: Story = {
  decorators: [
    (Story) => (
      <PartImageSourceContext value={() => "data:image/png;base64,"}>
        <Story />
      </PartImageSourceContext>
    ),
  ],
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("no image")).toBeVisible();
  },
};
