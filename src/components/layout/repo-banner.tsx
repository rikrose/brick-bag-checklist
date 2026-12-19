import { ExternalLink } from "lucide-react";

import { REPO_URL, SHOW_REPO_BANNER } from "#/config";

export interface RepoBannerProps {
  /** Whether to render the banner. Defaults to `SHOW_REPO_BANNER` in `src/config.ts`. */
  show?: boolean;
  /** Where the link goes. Defaults to `REPO_URL` in `src/config.ts`. */
  href?: string;
}

/**
 * A thin bar at the top of the page that links to the project's source code.
 * Turn it off with `SHOW_REPO_BANNER` in `src/config.ts`.
 */
export function RepoBanner({ show = SHOW_REPO_BANNER, href = REPO_URL }: RepoBannerProps) {
  if (!show) return null;

  return (
    <aside
      aria-label="Source code"
      className="bg-primary text-primary-foreground px-4 py-2 text-center text-sm"
    >
      This project is open source.{" "}
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 font-medium underline underline-offset-4"
      >
        View it on GitHub
        <ExternalLink className="size-3" aria-hidden />
      </a>
    </aside>
  );
}
