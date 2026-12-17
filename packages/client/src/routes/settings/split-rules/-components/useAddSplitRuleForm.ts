import { useForm } from "@tanstack/react-form";

import { EMPTY_RULE_FORM, splitRuleFormSchema, toSplitRuleCreate } from "../-utils/splitRuleForm";

import { notifySuccess } from "@/lib/notifications";
import { useSplitRuleStore } from "@/stores/splitRuleStore";

/**
 * TanStack Form state for the add-split-rule dialog (issue #40). Create adds the rule to the
 * client-only {@link useSplitRuleStore} and toasts; invalid fields are flagged on submit.
 */
export function useAddSplitRuleForm(onCreated: () => void) {
  const addRule = useSplitRuleStore(state => state.addRule);
  return useForm({
    defaultValues: EMPTY_RULE_FORM,
    validators: {
      onChange: splitRuleFormSchema,
    },
    onSubmit: ({
      value,
    }) => {
      const rule = addRule(toSplitRuleCreate(value));
      notifySuccess(rule.name ? `Created rule ${rule.name}` : "Created split rule");
      onCreated();
    },
  });
}

export type SplitRuleForm = ReturnType<typeof useAddSplitRuleForm>;
