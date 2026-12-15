import { createFileRoute } from "@tanstack/react-router";

import { AccountsTable } from "./-components/AccountsTable";

export const Route = createFileRoute("/institutions/accounts/")({
  component: AccountsTable,
});
