import type { PartImageSource } from "#/components/checklist/part-image";

/**
 * An offline stand-in for BrickLink part images: a tile tinted by colour ID with the part number
 * on it. Deterministic, so screenshots don't change when a remote image does.
 */
export const placeholderPartImage: PartImageSource = (line) => {
  const hue = (line.colorId * 47) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44">
<rect x="2" y="2" width="40" height="40" rx="6" fill="hsl(${hue} 45% 62%)" stroke="hsl(${hue} 45% 35%)" stroke-width="2"/>
<text x="22" y="26" font-family="monospace" font-size="9" text-anchor="middle" fill="#000">${line.itemId}</text>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};
