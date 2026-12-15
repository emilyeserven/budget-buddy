import { createFileRoute, redirect } from "@tanstack/react-router";

/** The Accounts page moved under Institutions; keep old /accounts links working. */
export const Route = createFileRoute("/accounts/")({
  beforeLoad: () => {
    throw redirect({
      to: "/institutions/accounts",
    });
  },
});
