import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import fixture from "../test/fixtures/lego-21318.bsx?raw";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import type { ElementIndex } from "#/lib/elements";

import { ChecklistApp, type ChecklistAppProps } from "./checklist-app";

const small = `<?xml version="1.0" encoding="UTF-8"?>
<BrickStoreXML><Inventory>
  <Item><ItemID>3023</ItemID><ItemTypeID>P</ItemTypeID><ColorID>11</ColorID><Qty>4</Qty><Remarks>Bag 1</Remarks></Item>
  <Item><ItemID>3001</ItemID><ItemTypeID>P</ItemTypeID><ColorID>5</ColorID><Qty>2</Qty><Remarks>Bag 1</Remarks></Item>
  <Item><ItemID>3024</ItemID><ItemTypeID>P</ItemTypeID><ColorID>1</ColorID><Qty>6</Qty><Remarks>Bag 2</Remarks></Item>
</Inventory></BrickStoreXML>`;

const elements: ElementIndex = {
  "3023|11": { elementIds: ["302326"], name: "Plate 1 x 2" },
  "3001|5": { elementIds: ["300121", "4114324"], name: "Brick 2 x 4" },
};

const BAG_1 = /^bag 1(?!\d)/i;

type User = ReturnType<typeof userEvent.setup>;

function setup(props: Partial<ChecklistAppProps> = {}) {
  const lookupElements = vi.fn(async () => elements);
  const user = userEvent.setup();
  const utils = render(
    <ChecklistApp storage={window.localStorage} lookupElements={lookupElements} {...props} />,
  );
  return { user, lookupElements, ...utils };
}

async function upload(user: User, xml: string, name = "lego-21318.bsx") {
  await user.upload(
    screen.getByLabelText(/bsx file/i),
    new File([xml], name, { type: "application/xml" }),
  );
  await screen.findByRole("button", { name: BAG_1 });
}

async function openBag(user: User, name: RegExp) {
  await user.click(screen.getByRole("button", { name }));
}

function row(partNo: string) {
  return screen.getByTestId(`line-${partNo}`);
}

beforeEach(() => {
  window.localStorage.clear();
});

describe("ChecklistApp", () => {
  it("shows one accordion item per bag after uploading a .bsx", async () => {
    const { user } = setup();
    await upload(user, fixture);
    const triggers = screen.getAllByRole("button", { name: /^(bag \d+|extra parts)/i });
    expect(triggers).toHaveLength(20);
  });

  it("lists component number, part number, name, colour and quantity for each line", async () => {
    const { user } = setup();
    await upload(user, small);
    await openBag(user, BAG_1);
    const r = within(row("3001"));
    expect(await r.findByText("300121 / 4114324")).toBeInTheDocument();
    expect(r.getByText("3001")).toBeInTheDocument();
    expect(r.getByText("Brick 2 x 4")).toBeInTheDocument();
    expect(r.getByText("Red")).toBeInTheDocument();
    expect(r.getByText("×2")).toBeInTheDocument();
  });

  it("looks up component numbers for the set number in the file name", async () => {
    const { user, lookupElements } = setup();
    await upload(user, small, "070e8a5f-lego-21318.bsx");
    await waitFor(() => expect(lookupElements).toHaveBeenCalledWith("21318-1"));
    expect(screen.getByLabelText(/set number/i)).toHaveValue("21318-1");
  });

  it("can look up a different set number", async () => {
    const { user, lookupElements } = setup();
    await upload(user, small, "my-parts.bsx");
    expect(lookupElements).not.toHaveBeenCalled();
    await user.type(screen.getByLabelText(/set number/i), "10294-1");
    await user.click(screen.getByRole("button", { name: /look up/i }));
    expect(lookupElements).toHaveBeenCalledWith("10294-1");
  });

  it("looks up the full 21318 inventory with a single call", async () => {
    const { user, lookupElements } = setup();
    await upload(user, fixture);
    await waitFor(() => expect(lookupElements).toHaveBeenCalledTimes(1));
  });

  it("does not look up a set again for another file of the same set", async () => {
    const { user, lookupElements } = setup();
    await upload(user, small, "lego-21318.bsx");
    await waitFor(() => expect(lookupElements).toHaveBeenCalledTimes(1));
    await upload(user, small, "21318 copy.bsx");
    await openBag(user, BAG_1);
    expect(await within(row("3023")).findByText("302326")).toBeInTheDocument();
    expect(lookupElements).toHaveBeenCalledTimes(1);
  });

  it("does not call again when Look up is pressed for a set already loaded", async () => {
    const { user, lookupElements } = setup();
    await upload(user, small, "lego-21318.bsx");
    await waitFor(() => expect(lookupElements).toHaveBeenCalledTimes(1));
    await user.click(screen.getByRole("button", { name: /look up/i }));
    await user.click(screen.getByRole("button", { name: /look up/i }));
    expect(lookupElements).toHaveBeenCalledTimes(1);
  });

  it("shows a lookup error and still works without component numbers", async () => {
    const { user } = setup({
      lookupElements: vi.fn(async () => {
        throw new Error("REBRICKABLE_API_KEY is not set");
      }),
    });
    await upload(user, small);
    expect((await screen.findByRole("alert")).textContent).toMatch(/REBRICKABLE_API_KEY/);
    await openBag(user, BAG_1);
    expect(within(row("3023")).getByTitle("Component number").textContent).toBe("—");
  });

  it("checking Complete fills Have with the quantity and mutes the line", async () => {
    const { user } = setup();
    await upload(user, small);
    await openBag(user, BAG_1);
    const r = within(row("3023"));
    const have = r.getByLabelText(/have/i);
    expect(have).toHaveValue("");
    await user.click(r.getByRole("checkbox", { name: /complete/i }));
    expect(have).toHaveValue("4");
    expect(row("3023")).toHaveAttribute("data-complete", "true");
  });

  it("colours the bag badge by checking status", async () => {
    const { user } = setup();
    await upload(user, small);
    const badge = () => screen.getByTestId("bag-status-Bag 1");
    expect(badge()).toHaveAttribute("data-status", "not-started");
    expect(badge()).toHaveTextContent("Not started · 0/2");

    await openBag(user, BAG_1);
    await user.click(within(row("3023")).getByRole("checkbox", { name: /complete/i }));
    expect(badge()).toHaveAttribute("data-status", "in-progress");
    expect(badge()).toHaveTextContent("Checking · 1/2");

    await user.type(within(row("3001")).getByLabelText(/have/i), "1");
    expect(badge()).toHaveAttribute("data-status", "missing");
    expect(badge()).toHaveTextContent("1 missing · 2/2");

    await user.click(within(row("3001")).getByRole("checkbox", { name: /complete/i }));
    expect(badge()).toHaveAttribute("data-status", "complete");
    expect(badge()).toHaveTextContent("Complete · 2/2");
  });

  it("Have only accepts digits", async () => {
    const { user } = setup();
    await upload(user, small);
    await openBag(user, BAG_1);
    const have = within(row("3023")).getByLabelText(/have/i);
    await user.type(have, "1a-.2");
    expect(have).toHaveValue("12");
  });

  it("lists missing pieces and their total under the accordion", async () => {
    const { user } = setup();
    await upload(user, small);
    await openBag(user, BAG_1);
    await user.type(within(row("3023")).getByLabelText(/have/i), "1");
    await user.type(within(row("3001")).getByLabelText(/have/i), "0");

    const missing = screen.getByRole("region", { name: /missing pieces/i });
    expect(within(missing).getByTestId("missing-total")).toHaveTextContent("5");
    expect(within(missing).getByTestId("missing-3023").textContent).toMatch(/3 missing/);
    expect(within(missing).getByTestId("missing-3023").textContent).toMatch(/302326/);
    expect(within(missing).getByTestId("missing-3001").textContent).toMatch(/2 missing/);

    await user.click(within(row("3023")).getByRole("checkbox", { name: /complete/i }));
    expect(within(missing).getByTestId("missing-total")).toHaveTextContent("2");
    expect(within(missing).queryByTestId("missing-3023")).not.toBeInTheDocument();
  });

  it("opens the bag of a missing piece and jumps to its line", async () => {
    const { user } = setup();
    await upload(user, small);
    await openBag(user, BAG_1);
    await user.type(within(row("3023")).getByLabelText(/have/i), "1");
    await openBag(user, BAG_1);
    expect(screen.queryByTestId("line-3023")).not.toBeInTheDocument();

    const missing = screen.getByRole("region", { name: /missing pieces/i });
    await user.click(
      within(within(missing).getByTestId("missing-3023")).getByRole("button", {
        name: /^show in bag: .*, bag 1$/i,
      }),
    );
    expect(screen.getByRole("button", { name: BAG_1 })).toHaveAttribute("aria-expanded", "true");
    expect(within(row("3023")).getByLabelText(/have/i)).toHaveFocus();
  });

  it("waits for the bag's open animation to finish before jumping", async () => {
    const { user } = setup();
    await upload(user, small);
    await openBag(user, BAG_1);
    await user.type(within(row("3023")).getByLabelText(/have/i), "1");
    await openBag(user, BAG_1);

    // jsdom has no Web Animations; pretend the opening content is animating.
    const getAnimations = vi.fn(() => [{}] as unknown as Animation[]);
    Object.defineProperty(HTMLElement.prototype, "getAnimations", {
      value: getAnimations,
      configurable: true,
    });
    try {
      const missing = screen.getByRole("region", { name: /missing pieces/i });
      await user.click(
        within(within(missing).getByTestId("missing-3023")).getByRole("button", {
          name: /^show in bag: .*, bag 1$/i,
        }),
      );
      const have = within(row("3023")).getByLabelText(/have/i);
      expect(getAnimations).toHaveBeenCalled();
      expect(have).not.toHaveFocus();

      const content = row("3023").closest<HTMLElement>('[data-slot="accordion-content"]')!;
      // Without AnimationEvent (jsdom), React listens for the prefixed event name.
      fireEvent(content, new Event("webkitAnimationEnd", { bubbles: true }));
      expect(have).toHaveFocus();
    } finally {
      delete (HTMLElement.prototype as { getAnimations?: unknown }).getAnimations;
    }
  });

  it("Next Bag closes the bag, opens the next and scrolls the finished bag to the top", async () => {
    const scrollIntoView = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      value: scrollIntoView,
      configurable: true,
    });
    try {
      const { user } = setup();
      await upload(user, small);
      await openBag(user, BAG_1);
      await user.click(screen.getByRole("button", { name: /next bag/i }));

      expect(screen.getByRole("button", { name: BAG_1 })).toHaveAttribute("aria-expanded", "false");
      expect(screen.getByRole("button", { name: /^bag 2/i })).toHaveAttribute(
        "aria-expanded",
        "true",
      );
      const bag1 = screen.getByRole("button", { name: BAG_1 }).closest("[data-bag]");
      expect(scrollIntoView.mock.contexts).toContain(bag1);
      expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
    } finally {
      delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView;
    }
  });

  it("restores progress when the same file name is uploaded again", async () => {
    const first = setup();
    await upload(first.user, small, "set-a.bsx");
    await openBag(first.user, BAG_1);
    await first.user.click(within(row("3023")).getByRole("checkbox", { name: /complete/i }));
    await first.user.type(within(row("3001")).getByLabelText(/have/i), "1");
    first.unmount();
    window.localStorage.setItem("bag-checklist:last-file", "");

    const second = setup();
    await upload(second.user, small, "set-a.bsx");
    await openBag(second.user, BAG_1);
    expect(within(row("3023")).getByLabelText(/have/i)).toHaveValue("4");
    expect(row("3023")).toHaveAttribute("data-complete", "true");
    expect(within(row("3001")).getByLabelText(/have/i)).toHaveValue("1");
    expect(second.lookupElements).not.toHaveBeenCalled();
  });

  it("keeps progress separate for different file names", async () => {
    const first = setup();
    await upload(first.user, small, "set-a.bsx");
    await openBag(first.user, BAG_1);
    await first.user.type(within(row("3001")).getByLabelText(/have/i), "1");

    await upload(first.user, small, "set-b.bsx");
    await openBag(first.user, BAG_1);
    expect(within(row("3001")).getByLabelText(/have/i)).toHaveValue("");
  });

  it("reopens the last file and its progress after a reload", async () => {
    const first = setup();
    await upload(first.user, small, "set-a.bsx");
    await openBag(first.user, BAG_1);
    await first.user.type(within(row("3001")).getByLabelText(/have/i), "1");
    first.unmount();

    const second = setup();
    const bag1 = await screen.findByRole("button", { name: BAG_1 });
    expect(screen.getByText(/set-a\.bsx/)).toBeInTheDocument();
    await second.user.click(bag1);
    expect(within(row("3001")).getByLabelText(/have/i)).toHaveValue("1");
  });

  it("Clear file returns to the first-visit screen, also after a reload, and keeps progress", async () => {
    const first = setup();
    expect(screen.queryByRole("button", { name: /clear file/i })).not.toBeInTheDocument();
    await upload(first.user, small, "set-a.bsx");
    await openBag(first.user, BAG_1);
    await first.user.type(within(row("3001")).getByLabelText(/have/i), "1");

    await first.user.click(screen.getByRole("button", { name: /clear file/i }));
    expect(screen.queryByRole("button", { name: BAG_1 })).not.toBeInTheDocument();
    expect(screen.getByText(/get your set's bsx file/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /clear file/i })).not.toBeInTheDocument();
    first.unmount();

    const second = setup();
    expect(screen.getByText(/get your set's bsx file/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: BAG_1 })).not.toBeInTheDocument();

    await upload(second.user, small, "set-a.bsx");
    await openBag(second.user, BAG_1);
    expect(within(row("3001")).getByLabelText(/have/i)).toHaveValue("1");
  });

  it("shows an error for a file that is not a BrickStore inventory", async () => {
    const { user } = setup();
    await user.upload(
      screen.getByLabelText(/bsx file/i),
      new File(["<html></html>"], "x.bsx", { type: "application/xml" }),
    );
    expect((await screen.findByRole("alert")).textContent).toMatch(/brickstore/i);
  });
});
