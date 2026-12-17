import type { TransactionForm } from "./useEditTransactionForm";
import type { SplitMode } from "../-utils/transactionForm";
import type { ComboboxGroup } from "@/components/MultiComboboxField";
import type { TransactionRow } from "@app/types";

import { useState } from "react";

import { MultiSplitFields } from "./MultiSplitFields";
import { NumberDraftInput } from "./NumberDraftInput";
import { fieldError } from "./useEditTransactionForm";
import { syncShares } from "../-utils/splitShares";
import {
  DEFAULT_SPLIT,
  SPLIT_MODES,
  SPLIT_MODE_LABELS,
  isValidSplitPercent,
  splitPeople,
  splitPercentOf,
  splitSummary,
} from "../-utils/transactionForm";

import { MultiComboboxField } from "@/components/MultiComboboxField";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

interface SplitFieldsProps {
  form: TransactionForm;
  transaction: TransactionRow;
  splitterGroups: ComboboxGroup[];
}

/**
 * "Split with" plus how the total is shared. One splitter picks their share (Half / Full / Custom
 * percentage) with a sentence spelling out what they owe; several splitters get "Split Evenly" or a
 * table of shares (issue #35). Clearing every splitter resets and hides the share.
 */
export function SplitFields({
  form,
  transaction,
  splitterGroups,
}: SplitFieldsProps) {
  const options = splitterGroups.flatMap(group => group.options);
  const nameOf = (id: string) =>
    id === transaction.owner
      ? transaction.ownerName
      : (options.find(option => option.value === id)?.label ?? "Unknown");

  return (
    <>
      <form.Field
        name="splitters"
        listeners={{
          onChange: ({
            value,
          }) => {
            form.setFieldValue(
              "shares",
              syncShares(
                form.getFieldValue("shares"),
                splitPeople(transaction.owner, value),
              ),
            );
            if (value.length > 1) return;
            // Back to one splitter (or none): a later second splitter starts out even again.
            form.setFieldValue("splitEvenly", true);
            if (value.length > 0) return;
            form.setFieldValue("splitMode", DEFAULT_SPLIT.splitMode);
            form.setFieldValue("splitPercent", DEFAULT_SPLIT.splitPercent);
          },
        }}
      >
        {field => (
          <MultiComboboxField
            id="transaction-splitter"
            label="Split with"
            value={field.state.value}
            groups={splitterGroups}
            changed={!field.state.meta.isDefaultValue}
            onChange={field.handleChange}
          />
        )}
      </form.Field>
      <form.Subscribe selector={state => state.values.splitters.length}>
        {(count) => {
          if (count === 0) return null;
          if (count > 1)
            return (
              <MultiSplitFields
                form={form}
                transaction={transaction}
                nameOf={nameOf}
              />
            );
          return (
            <SingleSplitFields
              form={form}
              transaction={transaction}
              nameOf={nameOf}
            />
          );
        }}
      </form.Subscribe>
    </>
  );
}

/** One splitter: their Half / Full / Custom share and what they owe the owner. */
function SingleSplitFields({
  form,
  transaction,
  nameOf,
}: {
  form: TransactionForm;
  transaction: TransactionRow;
  nameOf: (id: string) => string;
}) {
  return (
    <form.Subscribe selector={state => state.values}>
      {(values) => {
        const percent = splitPercentOf(values);
        return (
          <>
            <SplitShare
              form={form}
              isCustom={values.splitMode === "custom"}
            />
            {isValidSplitPercent(percent) && (
              <p className="px-2 text-sm text-muted-foreground">
                {splitSummary({
                  splitterName: nameOf(values.splitters[0]),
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
  );
}

/** The Custom button's label: `Custom`, or `Custom (35%)` once a valid percentage is stored. */
const customLabel = (percent: number | undefined) =>
  isValidSplitPercent(percent)
    ? `${SPLIT_MODE_LABELS.custom} (${percent}%)`
    : SPLIT_MODE_LABELS.custom;

/**
 * The Half / Full / Custom toggle. Clicking Custom turns that button into a focused percentage input
 * in its place. Clicking away with a valid percentage turns it back into a `Custom (35%)` button,
 * which keeps showing the stored percentage after switching to Half or Full; clicking it reopens the
 * input.
 */
function SplitShare({
  form,
  isCustom,
}: {
  form: TransactionForm;
  isCustom: boolean;
}) {
  const [isEditingCustom, setEditingCustom] = useState(false);
  const showInput = isCustom && isEditingCustom;

  return (
    <form.Field name="splitMode">
      {modeField => (
        <form.Field name="splitPercent">
          {(percentField) => {
            // A percentage left over from an earlier Custom pick doesn't count as a change under Half/Full.
            const changed
              = !modeField.state.meta.isDefaultValue
                || (isCustom && !percentField.state.meta.isDefaultValue);
            const error = isCustom
              ? fieldError(percentField.state.meta)
              : undefined;
            return (
              <div
                data-changed={changed || undefined}
                className={cn(
                  "space-y-2 rounded-md p-2",
                  changed
                  && `
                    bg-amber-100
                    dark:bg-amber-900/30
                  `,
                )}
              >
                <Label id="transaction-split-mode-label">Split</Label>
                <div className="flex items-center gap-0.5">
                  <ToggleGroup
                    type="single"
                    variant="outline"
                    aria-labelledby="transaction-split-mode-label"
                    value={modeField.state.value}
                    // Radix reports "" when the active item is clicked again: reopen Custom, else keep the mode.
                    onValueChange={(mode) => {
                      const next = (mode || modeField.state.value) as SplitMode;
                      setEditingCustom(next === "custom");
                      modeField.handleChange(next);
                    }}
                  >
                    {SPLIT_MODES.filter(
                      mode => !(showInput && mode === "custom"),
                    ).map(mode => (
                      <ToggleGroupItem
                        key={mode}
                        value={mode}
                        className="px-4"
                      >
                        {mode === "custom"
                          ? customLabel(percentField.state.value)
                          : SPLIT_MODE_LABELS[mode]}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                  {showInput && (
                    <NumberDraftInput
                      // It only mounts when the user clicks Custom, so taking focus is expected.
                      autoFocus
                      id="transaction-split-percent"
                      aria-label="Split percentage"
                      className="w-28"
                      unit="%"
                      value={percentField.state.value}
                      error={error}
                      errorId="transaction-split-percent-error"
                      onChange={percentField.handleChange}
                      onBlur={() => {
                        percentField.handleBlur();
                        if (isValidSplitPercent(percentField.state.value))
                          setEditingCustom(false);
                      }}
                    />
                  )}
                </div>
                {error && (
                  <p
                    id="transaction-split-percent-error"
                    className="text-sm text-destructive"
                  >
                    {error}
                  </p>
                )}
              </div>
            );
          }}
        </form.Field>
      )}
    </form.Field>
  );
}
