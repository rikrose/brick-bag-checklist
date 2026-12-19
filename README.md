# Bag checklist

Tick off a LEGO set's parts bag by bag, and find out what's actually missing.

## What is this, and why did I make it?

We thought we were missing some pieces from set
[21318-1, the LEGO Ideas Tree House](https://rebrickable.com/sets/21318-1/). It has over 3,000
pieces, so "it's probably fine" wasn't going to cut it.

My first plan was to go through the instructions step by step and put every piece back into its
bag. That turned out to be far too annoying: you spend most of your time flicking between pages
and hunting for one tiny piece at a time. So I went looking for a list of what
each bag contains, and found [BricksPerBag.com](https://bricksperbag.com/). It lists the parts in
every numbered bag, so I could gather each bag by part and count instead.

The problem was that BricksPerBag has no checkboxes. Keeping track of which of several hundred
lines I'd already counted, in my head, was not going well. So Claude and I made this website to
make re-bagging easier. You load the bag list, tick parts off as you count them, and it tells you
which pieces are really missing (and which bag they should be in).

## How to use it

### 1. Get your set's bag list

Go to [bricksperbag.com](https://bricksperbag.com/), enter your set number, click **Download**
and choose **BSX**. Then drag the `.bsx` file onto the page, or click **Choose .bsx file**.

![The first screen: steps to get a BSX file, and a drop zone for it](src/components/__screenshots__/checklist-app.stories.tsx/Empty-1-chromium-win32.png)

### 2. Look over your bags

The parts are grouped by bag, with one line per part and colour. Each bag shows how many lines
and pieces it holds, and a badge with its status: **Not started**, **Checking**, **Complete**, or
how many pieces are **missing**. Click a bag to open it.

The set number is taken from the file name. The app uses it to look up the LEGO component number
(element ID) of each part, which is the number printed in the parts list at the back of the
instructions. If it guessed wrong, type the right set number and click **Look up**.

![A loaded inventory: the file card, the set number, an open bag and the missing pieces](src/components/__screenshots__/checklist-app.stories.tsx/Reopened-1-chromium-win32.png)

### 3. Count each part

For each line, find the part in your pile and count it:

- If you have them all, tick **Complete**. This fills in **Have** with the full quantity and fades
  the line out, so you can see what's left.
- If you're short, type how many you found in **Have**. Here there should be 2 red 2 x 4 bricks,
  but only 1 turned up:

![One line: 2 needed, 1 counted in Have](src/components/checklist/__screenshots__/line-row.stories.tsx/Partly-Counted-1-chromium-win32.png)

When a bag is done, click **Next Bag**. It closes that bag, opens the next one and scrolls to it.

### 4. See what's missing

The **Missing pieces** card lists every part where **Have** is less than the bag quantity, with
how many are missing and which bag they belong to. Click **Show in bag** to jump to that line.

![The missing pieces card with three short parts](src/components/checklist/__screenshots__/missing-list.stories.tsx/Several-Missing-1-chromium-win32.png)

Use the component numbers to order replacements, or to check them against the parts list at the
back of the instructions.

### Your progress is saved

Everything is saved in your browser, per file name. Close the tab, come back tomorrow, and you'll
pick up where you left off. Opening a file with the same name restores its progress too.

- **Open a different file** switches to another set's list.
- **Clear file** takes you back to the first screen. Your progress for that file is kept, so you
  can load it again later.

It works on a phone as well, which is handy when the parts are spread over the floor.

## For developers

Web app for checking a LEGO set's parts bag by bag, from a BrickStore / BrickLink `.bsx` inventory.

TanStack Start · shadcn/ui · Vite+ (`vp`) · pnpm 10.28.0 (pinned via `packageManager`).

## Run

```sh
corepack enable        # once, so the pinned pnpm is used
pnpm install
echo REBRICKABLE_API_KEY=your-key > .env   # see .env.schema
pnpm dev               # http://localhost:3000
```

### The GitHub banner

The page shows a banner at the top that links to this repository. To hide it in your own copy,
set `SHOW_REPO_BANNER` to `false` in `src/config.ts`.

### Component numbers (LEGO element IDs)

`.bsx` files only hold BrickLink part + colour, not LEGO element IDs (e.g. 4181142 = part 2456 in White).
The app looks them up from Rebrickable's inventory for the set, which lists the exact elements used
in that set, including minifig parts and spares.

- Get a free API key in your Rebrickable account settings (API section). Put it in `.env` as
  `REBRICKABLE_API_KEY` (the dev server and the build stop with an error if it is missing). The key is only used by a TanStack Start server function and never reaches the browser.
- The set number is taken from the file name (`lego-21318.bsx` → `21318-1`). You can edit it and press **Look up**.
- Rebrickable is called **once per set**, never per part: one response holds the whole inventory, and every
  line in every bag reads from it, so a part that appears in several bags costs nothing extra. Results are
  cached by set number in the browser (shared by every file of that set) and in memory on the server, and
  simultaneous lookups for the same set share one request. Failed lookups aren't cached, so you can retry.
- If one part/colour has several element IDs in the set (e.g. a mould change), all are shown: `4211065 / 6178285`.
- For parts Rebrickable can't match, the column shows "—" and everything else still works.

### Environment variables (varlock)

Environment variables are managed by [varlock](https://varlock.dev). `.env.schema` (committed) declares
each variable, its type and whether it is secret. Put the real values in `.env` or `.env.local`
(both gitignored). varlock checks them when the dev server, build or deploy starts, and stops with a
clear error if one is missing or invalid.

- `pnpm env:check` shows the resolved values (secrets are redacted).
- Server code reads values with `import { ENV } from "varlock/env"`. Types come from `env.d.ts`,
  which varlock generates from the schema. Do not edit it.
- Do not create a `.dev.vars` file. varlock gives the values to the Workers runtime itself.

### Saved progress

Progress (Have and Complete) is saved in the browser's localStorage, keyed by file name. The file and its
looked-up component numbers are saved too. Uploading a file with the same name restores its progress, and
reloading the page reopens the last file.

## Scripts

| Command                | What it does                                              |
| ---------------------- | --------------------------------------------------------- |
| `pnpm dev`             | Dev server on port 3000                                   |
| `pnpm test`            | Run all tests once: unit tests and Storybook visual tests |
| `pnpm test:unit`       | Unit tests only (jsdom)                                   |
| `pnpm test:storybook`  | Storybook stories as tests in Chromium, with screenshots  |
| `pnpm test:watch`      | Tests in watch mode                                       |
| `pnpm storybook`       | Storybook on port 6006                                    |
| `pnpm build-storybook` | Static Storybook build in `storybook-static/`             |
| `pnpm check`           | Format, lint and type-check (`vp check`)                  |
| `pnpm build`           | Production build (Cloudflare Worker in `dist/`)           |
| `pnpm preview`         | Run the production build locally in the Workers runtime   |
| `pnpm run deploy`      | Build and deploy to Cloudflare (see Deploy)               |
| `pnpm env:check`       | Check and show the environment variables (varlock)        |

## Deploy

The app runs as a Cloudflare Worker at https://brick-bag-checklist.rikrose.net. The Worker serves
the static files and runs the server functions. `wrangler.jsonc` holds the Worker name, the
compatibility settings and the custom domain.

1. Make sure `rikrose.net` is a zone in your Cloudflare account. On the first deploy, Cloudflare
   creates the DNS record and certificate for the custom domain itself.
2. Log in once: `pnpm exec wrangler login`.
3. Make sure `.env` has the production value of `REBRICKABLE_API_KEY`.
4. Run `pnpm run deploy`.

`pnpm run deploy` builds the app, then runs `varlock-wrangler deploy`. That command uploads every item in
`.env.schema`: secret items as Worker secrets, the rest as plain vars.

> **Note:** `varlock-wrangler deploy` replaces **all** of the Worker's vars and secrets. A value that you
> set in the Cloudflare dashboard or with `wrangler secret put` is deleted unless it is in `.env.schema`.
> Add new variables to the schema, never to the dashboard.

For Workers Builds (Cloudflare's Git integration), set the build command to `pnpm build` and the deploy
command to `pnpm exec varlock-wrangler deploy`. Put `REBRICKABLE_API_KEY` under Settings → Build →
Variables and secrets.

To check a deploy without publishing it: `pnpm build && pnpm exec varlock-wrangler deploy --dry-run`.

## Visual tests

Every story in `src/**/*.stories.tsx` runs as a test in headless Chromium (Vitest browser mode with
`@storybook/addon-vitest`). The test renders the story, runs its `play` function, and then compares
a screenshot with the baseline in the `__screenshots__/` folder next to the story.

- First setup: `pnpm exec playwright install chromium`.
- A new story has no baseline. The first run writes one and fails. Look at the image, then run again.
- After an intended UI change, update the baselines with `pnpm test:storybook -u`. Look at the new
  images before you commit them.
- When a test fails, Vitest writes the actual image and a diff to `.vitest/attachments/`.
- Baselines are per platform (file names end in `-chromium-win32.png`). A different OS, such as a
  Linux CI runner, needs its own baselines.
- Part images come from an offline placeholder in Storybook (`.storybook/placeholder-image.ts`), not
  from BrickLink, so screenshots do not depend on the network.
- A story that is taller than its viewport fails. Give it `globals: { viewport: { value: "desktopPage" } }`
  or `"mobilePage"`.
- Accessibility violations (axe, via the a11y addon) fail the story's test and show in the
  Storybook panel.

## Behaviour

- Items are grouped into bags by their `<Remarks>` value; items without one go to "No bag".
- Each line shows the part image (from img.bricklink.com), component number (LEGO element ID),
  BrickLink part number and name, colour and quantity.
- **Complete** fills **Have** with the bag quantity and mutes the line. Unchecking keeps the Have value.
  Changing Have to a different number unchecks Complete.
- **Have** starts empty and only accepts digits.
- **Missing pieces** = bag quantity − Have, for every line where Have is filled in (never negative).

## Layout

- `src/lib/bsx.ts` – `.bsx` parser
- `src/lib/colors.ts` – BrickLink colour ID → name
- `src/lib/checklist.ts` – Have/Complete state and missing-piece calculation
- `src/lib/elements.ts` – Rebrickable fetch + BrickLink part/colour → element ID index
- `src/lib/lookup-cache.ts` – one-call-per-set cache for Rebrickable lookups
- `src/lib/storage.ts` – localStorage persistence keyed by file name
- `src/server/rebrickable.ts` – server function that holds the API key
- `src/config.ts` – settings for your own copy, such as `SHOW_REPO_BANNER`
- `src/components/checklist-app.tsx` – the app: state, persistence and lookups
- `src/components/layout/` – page parts outside the checklist, each with a `.stories.tsx`
  - `repo-banner.tsx` – the GitHub link at the top of the page (see `SHOW_REPO_BANNER`)
  - `app-header.tsx` – the page title and intro
- `src/components/checklist/` – presentational parts of the UI, each with a `.stories.tsx`
  - `inventory-card.tsx` – the inventory card: `file-picker.tsx` and `set-lookup-form.tsx`
  - `bag-list.tsx` – the accordion of bags
  - `bag-section.tsx` – one bag in the accordion, with `line-row.tsx`, `bag-status-badge.tsx` and
    `next-bag-button.tsx`
  - `missing-list.tsx` – the missing-pieces card
  - `part-image.tsx` – part image, with a context to swap the image source
  - `format.ts`, `scroll.ts` – display and scrolling helpers
- `src/routes/index.tsx` – the page: the repo banner, and the app with the Rebrickable server function
- `src/test/story-data.ts` – inventory data for the stories
- `public/` – favicons and web app manifest (`favicon.svg` is the source; the PNG and ICO files are rendered from it)
- `.storybook/` – Storybook config and the screenshot step (`vitest.setup.ts`)
- `src/components/ui/` – shadcn components (accordion, badge, button, card, checkbox, input, label)
