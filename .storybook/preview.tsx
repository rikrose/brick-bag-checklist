import type { Preview } from "@storybook/react-vite";

import { PartImageSourceContext } from "#/components/checklist/part-image";
import { cn } from "#/lib/utils";

import "../src/styles.css";
import { placeholderPartImage } from "./placeholder-image";

const preview: Preview = {
  decorators: [
    (Story, { parameters }) => (
      <PartImageSourceContext value={placeholderPartImage}>
        {/*
          What the visual test screenshots. Story parameters: `fit: true` shrinks it to the
          content's width; `bleed: true` drops the padding (for full pages).
        */}
        <div
          data-story-capture
          className={cn("flow-root", !parameters.bleed && "p-4", parameters.fit && "w-fit")}
        >
          <Story />
        </div>
      </PartImageSourceContext>
    ),
  ],
  parameters: {
    layout: "fullscreen",
    viewport: {
      // Full-page sizes, tall enough that a page story fits in one screenshot.
      options: {
        desktopPage: { name: "Desktop page", styles: { width: "1200px", height: "1600px" } },
        mobilePage: { name: "Mobile page", styles: { width: "320px", height: "2000px" } },
      },
    },
    // Accessibility violations fail the story's test.
    a11y: { test: "error" },
  },
};

export default preview;
