import { createFileRoute } from "@tanstack/react-router";

import { BalancesPage } from "./-components/BalancesPage";

export const Route = createFileRoute("/balances/")({
  component: BalancesPage,
});
