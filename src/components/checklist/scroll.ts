/** Scrolls a line into view and focuses its "Have" field. */
export function scrollToLine(key: string) {
  const have = document.getElementById(`have-${key}`);
  if (!have) return;
  have.closest("li")?.scrollIntoView?.({ behavior: "smooth", block: "center" });
  have.focus({ preventScroll: true });
}

/** Scrolls a bag's header to near the top of the window (the item's scroll margin). */
export function scrollToBag(name: string) {
  const item = Array.from(document.querySelectorAll<HTMLElement>("[data-bag]")).find(
    (el) => el.dataset.bag === name,
  );
  item?.scrollIntoView?.({ behavior: "smooth", block: "start" });
}
