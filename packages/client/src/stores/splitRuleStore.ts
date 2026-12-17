import type { SplitRule, SplitRuleCreate } from "@app/types";

import { create } from "zustand";

import { randomId } from "@/lib/utils";

/**
 * Split rules created on the Settings → Split rules page (issue #40). Client state only, deliberately
 * NOT persisted: a rule lives until the page reloads. Once rules are stored server-side this becomes
 * a `useSplitRules` query hook instead.
 */
interface SplitRuleState {
  rules: SplitRule[];
  /** Append a new rule (a fresh id is assigned) and return it. */
  addRule: (rule: SplitRuleCreate) => SplitRule;
}

export const useSplitRuleStore = create<SplitRuleState>()((set, get) => ({
  rules: [],
  addRule: (rule) => {
    const created: SplitRule = {
      ...rule,
      id: randomId(),
    };
    set({
      rules: [...get().rules, created],
    });
    return created;
  },
}));
