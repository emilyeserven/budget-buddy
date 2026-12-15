import type { TransactionForm } from "./useEditTransactionForm";
import type { SplitMode } from "../-utils/transactionForm";
import type { ComboboxGroup } from "@/components/ComboboxField";
import type { TransactionRow } from "@app/types";

import { useRef, useState } from "react";

import { fieldError } from "./useEditTransactionForm";
import { DEFAULT_SPLIT, SPLIT_MODES, SPLIT_MODE_LABELS, splitPercentOf, splitSummary } from "../-utils/transactionForm";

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

const PRESET_MODES = SPLIT_MODES.filter(mode => mode !== "custom");

/**
 * The Half / Full / Custom toggle. Clicking Custom turns that button into a focused percentage input
 * in its place; picking Half or Full turns it back into a button.
 */
function SplitShare({
  form, isCustom,
}: { form: TransactionForm;
  isCustom: boolean; }) {
  // Focus the input only when the user picks Custom, not when the form opens on a saved custom split.
  const focusCustomInput = useRef(false);

  return (
    <form.Field name="splitMode">
      {modeField => (
        <form.Field name="splitPercent">
          {(percentField) => {
            const changed = !modeField.state.meta.isDefaultValue || !percentField.state.meta.isDefaultValue;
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
                    // Radix reports "" when the active item is clicked again; keep the current mode.
                    onValueChange={(mode) => {
                      if (!mode) return;
                      focusCustomInput.current = mode === "custom";
                      modeField.handleChange(mode as SplitMode);
                    }}
                  >
                    {(isCustom ? PRESET_MODES : SPLIT_MODES).map(mode => (
                      <ToggleGroupItem
                        key={mode}
                        value={mode}
                        className="px-4"
                      >
                        {SPLIT_MODE_LABELS[mode]}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                  {isCustom && (
                    <CustomPercentInput
                      value={percentField.state.value}
                      error={error}
                      inputRef={(input) => {
                        if (!input || !focusCustomInput.current) return;
                        focusCustomInput.current = false;
                        input.focus();
                      }}
                      onChange={percentField.handleChange}
                      onBlur={percentField.handleBlur}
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
  value, error, inputRef, onChange, onBlur,
}: { value: number | undefined;
  error: string | undefined;
  inputRef: (input: HTMLInputElement | null) => void;
  onChange: (value: number | undefined) => void;
  onBlur: () => void; }) {
  const [draft, setDraft] = useState(value === undefined ? "" : String(value));
  return (
    <InputGroup className="w-28">
      <Input
        ref={inputRef}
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
