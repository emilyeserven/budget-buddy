import type { SplitRuleForm } from "./useAddSplitRuleForm";
import type { ComboboxGroup } from "@/components/MultiComboboxField";

import { singlePick } from "../-utils/splitRuleForm";

import { MultiComboboxField } from "@/components/MultiComboboxField";
import { SplitShareField } from "@/components/SplitShareField";
import { fieldError } from "@/lib/formErrors";
import { NONE_VALUE } from "@/lib/selectOptions";

interface RuleSplitSectionProps {
  form: SplitRuleForm;
  splitterGroups: ComboboxGroup[];
  submitted: boolean;
}

/** The "How to split" section: who matching transactions are split with, and their share. */
export function RuleSplitSection({
  form, splitterGroups, submitted,
}: RuleSplitSectionProps) {
  return (
    <fieldset className="space-y-1">
      <legend className="text-sm font-semibold">How to split</legend>
      <form.Field name="splitter">
        {field => (
          <MultiComboboxField
            id="split-rule-splitter"
            label="Split with"
            value={field.state.value === NONE_VALUE ? [] : [field.state.value]}
            groups={splitterGroups}
            changed={false}
            error={fieldError(field.state.meta, submitted)}
            // A rule has one splitter: picking someone replaces the previous pick.
            onChange={picked => field.handleChange(singlePick(field.state.value, picked))}
          />
        )}
      </form.Field>
      <form.Field name="splitMode">
        {modeField => (
          <form.Field name="splitPercent">
            {percentField => (
              <SplitShareField
                idPrefix="split-rule"
                mode={modeField.state.value}
                percent={percentField.state.value}
                error={fieldError(percentField.state.meta, submitted)}
                onModeChange={modeField.handleChange}
                onPercentChange={percentField.handleChange}
                onPercentBlur={percentField.handleBlur}
              />
            )}
          </form.Field>
        )}
      </form.Field>
    </fieldset>
  );
}
