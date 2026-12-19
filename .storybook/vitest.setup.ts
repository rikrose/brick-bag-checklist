import { afterEach, expect } from "vite-plus/test";
import { page } from "vite-plus/test/browser";

/**
 * Visual regression: after each story renders (and its play function, if any, has run), compare
 * a screenshot of it with the baseline in __screenshots__/. A missing baseline is written and the
 * test fails once; rerun to pass. Update baselines with `pnpm test:storybook -u`.
 *
 * The capture area is the wrapper added in preview.tsx. Opt a story out with
 * `parameters: { screenshot: false }`.
 */

/** Resolves after the browser has laid out and painted the current DOM. */
function nextPaint() {
  return new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  );
}

afterEach(async (context) => {
  const story = (context as { story?: { parameters: Record<string, unknown> } }).story;
  if (!story || story.parameters.screenshot === false) return;
  if (context.task.result?.state === "fail") return;
  const root = document.querySelector<HTMLElement>("[data-story-capture]") ?? document.body;

  // Anything below the viewport isn't painted, so it would be blank in the screenshot.
  const bottom = Math.ceil(root.getBoundingClientRect().bottom);
  if (bottom > window.innerHeight) {
    throw new Error(
      `Story is ${bottom}px tall but the viewport is ${window.innerHeight}px. Give it a taller ` +
        `viewport, e.g. globals: { viewport: { value: "desktopPage" } } (see preview.tsx).`,
    );
  }

  // Part images load lazily; wait until every one has loaded (or failed).
  await Promise.all(
    Array.from(root.querySelectorAll("img"), (img) => img.decode().catch(() => undefined)),
  );
  await nextPaint();
  await expect.element(page.elementLocator(root)).toMatchScreenshot();
});
