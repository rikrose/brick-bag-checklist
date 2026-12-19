import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn } from "storybook/test";

import { setHave, toggleComplete } from "#/lib/checklist";
import { bag1, elements } from "#/test/story-data";

import { LineRow } from "./line-row";

const meta = {
  component: LineRow,
  decorators: [
    (Story) => (
      <ul className="divide-y">
        <Story />
      </ul>
    ),
  ],
  args: {
    line: bag1.lines[0]!,
    elements,
    have: "",
    complete: false,
    onHave: fn(),
    onComplete: fn(),
  },
} satisfies Meta<typeof LineRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unchecked: Story = {};

/** No Rebrickable data yet: a dash for the component number and no part name. */
export const WithoutComponentNumber: Story = {
  args: { elements: undefined },
};

/** Two element IDs for one part and colour. */
export const SeveralComponentNumbers: Story = {
  args: { line: bag1.lines[1]! },
};

export const LongPartName: Story = {
  args: { line: bag1.lines[3]! },
};

export const PartlyCounted: Story = {
  args: { line: bag1.lines[1]!, have: "1" },
};

export const Complete: Story = {
  args: { have: "4", complete: true },
};

export const Mobile: Story = {
  args: { have: "2" },
  globals: { viewport: { value: "mobile1" } },
};

/** Ticking Complete fills Have with the bag quantity; editing Have clears Complete again. */
export const Interactive: Story = {
  render: function Render(args) {
    const [state, setState] = useState({ have: "", complete: false });
    return (
      <LineRow
        {...args}
        have={state.have}
        complete={state.complete}
        onHave={(line, v) => setState((s) => setHave({ [line.key]: s }, line, v)[line.key]!)}
        onComplete={(line, c) =>
          setState((s) => toggleComplete({ [line.key]: s }, line, c)[line.key]!)
        }
      />
    );
  },
  play: async ({ canvas, userEvent }) => {
    const have = canvas.getByLabelText("Have");
    const complete = canvas.getByRole("checkbox", { name: "Complete" });
    await userEvent.click(complete);
    await expect(have).toHaveValue("4");
    await userEvent.clear(have);
    await userEvent.type(have, "3");
    await expect(complete).not.toBeChecked();
  },
};
