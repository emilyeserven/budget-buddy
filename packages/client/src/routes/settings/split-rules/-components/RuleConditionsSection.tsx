import type { SplitRuleForm } from "./useAddSplitRuleForm";
import type { ConditionField } from "../-utils/splitRuleForm";
import type { FilterOption } from "@/lib/filterOptions";

import { CONDITION_FIELDS, CONDITION_LABELS, describeRuleMatch } from "../-utils/splitRuleForm";

import { MultiSelectCombobox } from "@/components/MultiSelectCombobox";
import { Label } from "@/components/ui/label";
import { fieldError } from "@/lib/formErrors";

/** The trigger text for each picker, e.g. "Payees (2)". */
const PICKER_LABELS: Record<ConditionField, string> = {
  owners: "Owners",
  payees: "Payees",
  accounts: "Accounts",
  institutions: "Institutions",
};

interface RuleConditionsSectionProps {
  form: SplitRuleForm;
  options: Record<ConditionField, FilterOption[]>;
  submitted: boolean;
}

/** The "Conditions" section: one multi-select per condition, with an error until one is picked. */
export function RuleConditionsSection({
  form, options, submitted,
}: RuleConditionsSectionProps) {
  return (
    <form.Field name="conditions">
      {(conditionsField) => {
        const error = fieldError(conditionsField.state.meta, submitted);
        return (
          <fieldset
            className="space-y-2"
            aria-describedby={error ? "split-rule-conditions-error" : undefined}
          >
            <legend className="text-sm font-semibold">Conditions</legend>
            <p className="text-sm text-muted-foreground">Pick at least one value. Leave a condition empty to ignore it.</p>
            <div
              className="
                grid gap-x-2
                sm:grid-cols-2
              "
            >
              {CONDITION_FIELDS.map(field => (
                <form.Field
                  key={field}
                  name={`conditions.${field}`}
                >
                  {conditionField => (
                    <ConditionPicker
                      field={field}
                      options={options[field]}
                      selected={conditionField.state.value}
                      onChange={conditionField.handleChange}
                    />
                  )}
                </form.Field>
              ))}
            </div>
            <form.Subscribe selector={state => state.values.conditions}>
              {(conditions) => {
                const sentence = describeRuleMatch(conditions, options);
                return sentence && (
                  <p
                    aria-live="polite"
                    className="px-2 text-sm"
                  >
                    {sentence}
                  </p>
                );
              }}
            </form.Subscribe>
            {error && (
              <p
                id="split-rule-conditions-error"
                className="px-2 text-sm text-destructive"
              >
                {error}
              </p>
            )}
          </fieldset>
        );
      }}
    </form.Field>
  );
}

function ConditionPicker({
  field, options, selected, onChange,
}: { field: ConditionField;
  options: FilterOption[];
  selected: string[];
  onChange: (selected: string[]) => void; }) {
  const id = `split-rule-${field}`;
  return (
    // Padded like `FieldShell` so the pickers line up with the other fields.
    <div className="space-y-2 p-2">
      <Label htmlFor={id}>{CONDITION_LABELS[field]}</Label>
      <MultiSelectCombobox
        id={id}
        label={PICKER_LABELS[field]}
        ariaLabel={CONDITION_LABELS[field]}
        className="w-full justify-between font-normal"
        options={options}
        selected={selected}
        onChange={onChange}
      />
    </div>
  );
}
