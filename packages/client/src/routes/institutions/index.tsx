import { createFileRoute } from "@tanstack/react-router";

import { InstitutionsTable } from "./-components/InstitutionsTable";

export const Route = createFileRoute("/institutions/")({
  component: InstitutionsTable,
});
