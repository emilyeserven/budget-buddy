import { createFileRoute, redirect } from "@tanstack/react-router";

/** Settings has no page of its own yet; send visitors to its only section. */
export const Route = createFileRoute("/settings/")({
  beforeLoad: () => {
    throw redirect({
      to: "/settings/split-rules",
    });
  },
});
