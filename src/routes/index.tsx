import { createFileRoute } from "@tanstack/react-router";

import { ChecklistApp } from "#/components/checklist-app";
import { RepoBanner } from "#/components/layout/repo-banner";
import { getSetElements } from "#/server/rebrickable";

const lookupElements = (setNum: string) => getSetElements({ data: setNum });

function Home() {
  return (
    <>
      <RepoBanner />
      <ChecklistApp lookupElements={lookupElements} />
    </>
  );
}

export const Route = createFileRoute("/")({ component: Home });
