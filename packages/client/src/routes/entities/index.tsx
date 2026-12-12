import { createFileRoute } from "@tanstack/react-router";

import { EntitiesTable } from "./-components/EntitiesTable";

export const Route = createFileRoute("/entities/")({
  component: EntitiesTable,
});
