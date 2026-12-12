import { createFileRoute } from "@tanstack/react-router";

import { TransactionsManager } from "./-components/TransactionsManager";

export const Route = createFileRoute("/transactions/")({
  component: TransactionsManager,
});
