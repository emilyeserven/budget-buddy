import type { TransactionForm } from "./useEditTransactionForm";
import type { SplitMode } from "../-utils/transactionForm";
import type { ComboboxGroup } from "@/components/ComboboxField";
import type { TransactionRow } from "@app/types";

import { useState } from "react";

import { fieldError } from "./useEditTransactionForm";
import { DEFAULT_SPLIT, SPLIT_MODES, SPLIT_MODE_LABELS, isValidSplitPercent, splitPercentOf, splitSummary } from "../-utils/transactionForm";

import { ComboboxField } from "@/components/ComboboxField";
import { Input } from "@/components/ui/input";
import { InputAddon, InputGroup } from "@/components/ui/input-group";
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
          const showSummary = name !== undefined && isValidSplitPercent(percent);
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

/** The Custom button's label: `Custom`, or `Custom (35%)` once a valid percentage is stored. */
const customLabel = (percent: number | undefined) =>
  (isValidSplitPercent(percent) ? `${SPLIT_MODE_LABELS.custom} (${percent}%)` : SPLIT_MODE_LABELS.custom);

/**
 * The Half / Full / Custom toggle. Clicking Custom turns that button into a focused percentage input
 * in its place. Clicking away with a valid percentage turns it back into a `Custom (35%)` button,
 * which keeps showing the stored percentage after switching to Half or Full; clicking it reopens the
 * input.
 */
function SplitShare({
  form, isCustom,
}: { form: TransactionForm;
  isCustom: boolean; }) {
  const [isEditingCustom, setEditingCustom] = useState(false);
  const showInput = isCustom && isEditingCustom;

  return (
    <form.Field name="splitMode">
      {modeField => (
        <form.Field name="splitPercent">
          {(percentField) => {
            // A percentage left over from an earlier Custom pick doesn't count as a change under Half/Full.
            const changed = !modeField.state.meta.isDefaultValue
              || (isCustom && !percentField.state.meta.isDefaultValue);
            const error = isCustom ? fieldError(percentField.state.meta) : undefined;
            return (
              <div
                data-changed={changed || undefined}
                className={cn(
                  "space-y-2 rounded-md p-2",
                  changed && `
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
                    {SPLIT_MODES.filter(mode => !(showInput && mode === "custom")).map(mode => (
                      <ToggleGroupItem
                        key={mode}
                        value={mode}
                        className="px-4"
                      >
                        {mode === "custom" ? customLabel(percentField.state.value) : SPLIT_MODE_LABELS[mode]}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                  {showInput && (
                    <CustomPercentInput
                      value={percentField.state.value}
                      error={error}
                      onChange={percentField.handleChange}
                      onBlur={() => {
                        percentField.handleBlur();
                        if (isValidSplitPercent(percentField.state.value)) setEditingCustom(false);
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

/** Digits with at most one decimal point; anything else typed is ignored. */
const PERCENT_DRAFT = /^\d*\.?\d*$/;

/** A draft like `""` or `"."` holds no number yet. */
const parsePercent = (draft: string) => (/\d/.test(draft) ? Number(draft) : undefined);

/**
 * The custom split percentage as a text input with a `%` suffix. It keeps its own draft text so a
 * half-typed value such as `12.` isn't reformatted while typing.
 */
function CustomPercentInput({
  value, error, onChange, onBlur,
}: { value: number | undefined;
  error: string | undefined;
  onChange: (value: number | undefined) => void;
  onBlur: () => void; }) {
  const [draft, setDraft] = useState(value === undefined ? "" : String(value));
  return (
    <InputGroup className="w-28">
      <Input
        // It only mounts when the user clicks Custom, so taking focus is expected.
        autoFocus
        id="transaction-split-percent"
        aria-label="Split percentage"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "transaction-split-percent-error" : undefined}
        inputMode="decimal"
        className="pe-6 tabular-nums"
        value={draft}
        onChange={(event) => {
          const next = event.target.value.trim();
          if (!PERCENT_DRAFT.test(next)) return;
          setDraft(next);
          onChange(parsePercent(next));
        }}
        onBlur={onBlur}
      />
      <InputAddon
        align="inline-end"
        className="pe-2 text-sm text-muted-foreground"
      >
        %
      </InputAddon>
    </InputGroup>
  );
}
