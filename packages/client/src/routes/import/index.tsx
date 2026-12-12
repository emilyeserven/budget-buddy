import { createFileRoute } from "@tanstack/react-router";

import { CsvImporter } from "./-components/CsvImporter";

export const Route = createFileRoute("/import/")({
  component: CsvImporter,
});
