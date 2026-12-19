import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";

import { FilePicker } from "./file-picker";

const meta = {
  component: FilePicker,
  args: { fileName: null, error: null, bagCount: 0, totalPieces: 0, onFile: fn() },
} satisfies Meta<typeof FilePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Loaded: Story = {
  args: { fileName: "lego-21318.bsx", bagCount: 20, totalPieces: 3036 },
};

export const ParseError: Story = {
  args: {
    error: "This is not a BrickStore (.bsx) inventory file. Expected a BrickStore .bsx file.",
  },
};
