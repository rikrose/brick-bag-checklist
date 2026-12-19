import { createFileRoute } from "@tanstack/react-router";

import { ChecklistApp } from "#/components/checklist-app";
import { getSetElements } from "#/server/rebrickable";

const lookupElements = (setNum: string) => getSetElements({ data: setNum });

function Home() {
  return <ChecklistApp lookupElements={lookupElements} />;
}

export const Route = createFileRoute("/")({ component: Home });
