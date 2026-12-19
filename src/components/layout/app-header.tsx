/** The page title and a one-line explanation of the app. */
export function AppHeader() {
  return (
    <header className="flex flex-col gap-1">
      <h1 className="text-2xl font-bold tracking-tight">Bag checklist</h1>
      <p className="text-muted-foreground text-sm">
        Load your set's <code>.bsx</code> inventory from bricksperbag.com and tick off parts bag by
        bag. Progress is saved in this browser per file name.
      </p>
    </header>
  );
}
