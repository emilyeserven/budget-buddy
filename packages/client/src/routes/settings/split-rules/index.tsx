import { createFileRoute } from "@tanstack/react-router";

import { SplitRulesManager } from "./-components/SplitRulesManager";

export const Route = createFileRoute("/settings/split-rules/")({
  component: SplitRulesManager,
});
