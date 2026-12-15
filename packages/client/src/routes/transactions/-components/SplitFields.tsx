import type { TransactionForm } from "./useEditTransactionForm";
import type { SplitMode } from "../-utils/transactionForm";
import type { ComboboxGroup } from "@/components/ComboboxField";
import type { TransactionRow } from "@app/types";

import { fieldError } from "./useEditTransactionForm";
import { DEFAULT_SPLIT, SPLIT_MODES, SPLIT_MODE_LABELS, splitPercentOf, splitSummary } from "../-utils/transactionForm";

import { ComboboxField } from "@/components/ComboboxField";
import { NumberField } from "@/components/DraftFields";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { NONE_VALUE } from "@/lib/selectOptions";
import { cn } from "@/lib/utils";

interface SplitFieldsProps {
  form: TransactionForm;
  transaction: TransactionRow;
  splitterGroups: ComboboxGroup[];
}

/**
 * "Split with" plus the splitter's share (Half / Full / Custom percentage) and a sentence spelling out
 * what they owe. Clearing the splitter resets and hides the share.
 */
export function SplitFields({
  form, transaction, splitterGroups,
}: SplitFieldsProps) {
  const splitterName = (id: string) =>
    splitterGroups.flatMap(group => group.options).find(option => option.value === id)?.label;

  return (
    <>
      <form.Field
        name="splitter"
        listeners={{
          onChange: ({
            value,
          }) => {
            if (value !== NONE_VALUE) return;
            form.setFieldValue("splitMode", DEFAULT_SPLIT.splitMode);
            form.setFieldValue("splitPercent", DEFAULT_SPLIT.splitPercent);
          },
        }}
      >
        {field => (
          <ComboboxField
            id="transaction-splitter"
            label="Split with"
            value={field.state.value}
            groups={splitterGroups}
            changed={!field.state.meta.isDefaultValue}
            onChange={field.handleChange}
          />
        )}
      </form.Field>
      <form.Subscribe selector={state => state.values}>
        {(values) => {
          if (values.splitter === NONE_VALUE) return null;
          const percent = splitPercentOf(values);
          const name = splitterName(values.splitter);
          const showSummary = name !== undefined && percent !== undefined && percent > 0 && percent <= 100;
          return (
            <>
              <SplitShare
                form={form}
                isCustom={values.splitMode === "custom"}
              />
              {showSummary && (
                <p className="px-2 text-sm text-muted-foreground">
                  {splitSummary({
                    splitterName: name,
                    ownerName: transaction.ownerName,
                    percent,
                    total: transaction.total,
                  })}
                </p>
              )}
            </>
          );
        }}
      </form.Subscribe>
    </>
  );
}

/** The Half / Full / Custom toggle, with the percentage input for Custom. */
function SplitShare({
  form, isCustom,
}: { form: TransactionForm;
  isCustom: boolean; }) {
  return (
    <>
      <form.Field name="splitMode">
        {field => (
          <div
            data-changed={!field.state.meta.isDefaultValue || undefined}
            className={cn(
              "space-y-2 rounded-md p-2",
              !field.state.meta.isDefaultValue && `
                bg-amber-100
                dark:bg-amber-900/30
              `,
            )}
          >
            <Label id="transaction-split-mode-label">Split</Label>
            <ToggleGroup
              type="single"
              variant="outline"
              aria-labelledby="transaction-split-mode-label"
              value={field.state.value}
              // Radix reports "" when the active item is clicked again; keep the current mode.
              onValueChange={(mode) => {
                if (mode) field.handleChange(mode as SplitMode);
              }}
            >
              {SPLIT_MODES.map(mode => (
                <ToggleGroupItem
                  key={mode}
                  value={mode}
                  className="px-4"
                >
                  {SPLIT_MODE_LABELS[mode]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        )}
      </form.Field>
      {isCustom && (
        <form.Field name="splitPercent">
          {field => (
            <NumberField
              id="transaction-split-percent"
              label="Split percentage"
              value={field.state.value}
              changed={!field.state.meta.isDefaultValue}
              error={fieldError(field.state.meta)}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
            />
          )}
        </form.Field>
      )}
    </>
  );
}
