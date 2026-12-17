import type { TransactionForm } from "./useEditTransactionForm";
import type { ComboboxGroup } from "@/components/MultiComboboxField";
import type { TransactionRow } from "@app/types";

import { MultiSplitFields } from "./MultiSplitFields";
import { syncShares } from "../-utils/splitShares";
import {
  DEFAULT_SPLIT,
  splitPeople,
  splitPercentOf,
  splitSummary,
} from "../-utils/transactionForm";

import { MultiComboboxField } from "@/components/MultiComboboxField";
import { SplitShareField } from "@/components/SplitShareField";
import { fieldError } from "@/lib/formErrors";
import { isValidSplitPercent } from "@/lib/splits";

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

/** Binds {@link SplitShareField} to the form's split mode and custom percentage. */
function SplitShare({
  form,
  isCustom,
}: {
  form: TransactionForm;
  isCustom: boolean;
}) {
  return (
    <form.Field name="splitMode">
      {modeField => (
        <form.Field name="splitPercent">
          {percentField => (
            <SplitShareField
              idPrefix="transaction"
              mode={modeField.state.value}
              percent={percentField.state.value}
              error={fieldError(percentField.state.meta)}
              // A percentage left over from an earlier Custom pick doesn't count as a change under Half/Full.
              changed={!modeField.state.meta.isDefaultValue
                || (isCustom && !percentField.state.meta.isDefaultValue)}
              onModeChange={modeField.handleChange}
              onPercentChange={percentField.handleChange}
              onPercentBlur={percentField.handleBlur}
            />
          )}
        </form.Field>
      )}
    </form.Field>
  );
}
