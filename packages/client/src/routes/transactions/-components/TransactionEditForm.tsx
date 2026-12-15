import type { TransactionForm } from "./useEditTransactionForm";
import type { Entity, TransactionRow } from "@app/types";

import { SPLIT_TYPES } from "@app/types";

import { DetailRow } from "./DetailRow";
import { firstError, useEditTransactionForm } from "./useEditTransactionForm";

import { NumberField, SelectField, TextareaField, TextField } from "@/components/DraftFields";
import { Button } from "@/components/ui/button";
import { SheetFooter } from "@/components/ui/sheet";
import { useEntities } from "@/hooks/useEntities";
import { SPLIT_TYPE_LABELS, formatCurrency } from "@/lib/format";
import { NONE_OPTION, NONE_VALUE, toOptions } from "@/lib/selectOptions";

const SPLIT_TYPE_OPTIONS = [NONE_OPTION, ...toOptions(SPLIT_TYPES, SPLIT_TYPE_LABELS)];
const NO_ENTITIES: Entity[] = [];

interface TransactionEditFormProps {
  transaction: TransactionRow;
  /** Leave edit mode — after a successful Save, or on Cancel (which discards the draft). */
  onDone: () => void;
}

/**
 * The details drawer in edit mode (issue #5): name, payee, split, URL and description are editable; the
 * imported date, time, total and account stay read-only. Changed fields are shaded until Save.
 */
export function TransactionEditForm({
  transaction, onDone,
}: TransactionEditFormProps) {
  const form = useEditTransactionForm(transaction, onDone);
  const {
    data: entities = NO_ENTITIES,
  } = useEntities();
  const entityOptions = entities.map(entity => ({
    value: entity.id,
    label: entity.name,
  }));

  return (
    <form
      className="flex flex-1 flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <dl className="grid grid-cols-2 gap-4 px-4">
        <DetailRow label="Total">
          <span className="tabular-nums">{formatCurrency(transaction.total)}</span>
        </DetailRow>
        <DetailRow label="Account">{transaction.accountName}</DetailRow>
        <DetailRow label="Owner">{transaction.ownerName}</DetailRow>
      </dl>
      <div className="grid gap-2 px-2">
        <form.Field name="name">
          {field => (
            <TextField
              id="transaction-name"
              label="Name"
              value={field.state.value}
              changed={!field.state.meta.isDefaultValue}
              error={firstError(field.state.meta.errors)}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
            />
          )}
        </form.Field>
        <form.Field name="payee">
          {field => (
            <SelectField
              id="transaction-payee"
              label="Payee"
              value={field.state.value}
              options={entityOptions}
              changed={!field.state.meta.isDefaultValue}
              error={firstError(field.state.meta.errors)}
              onChange={field.handleChange}
            />
          )}
        </form.Field>
        <SplitFields
          form={form}
          splitterOptions={[NONE_OPTION, ...entityOptions]}
        />
        <form.Field name="url">
          {field => (
            <TextField
              id="transaction-url"
              label="URL"
              type="url"
              value={field.state.value}
              changed={!field.state.meta.isDefaultValue}
              error={firstError(field.state.meta.errors)}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
            />
          )}
        </form.Field>
        <form.Field name="description">
          {field => (
            <TextareaField
              id="transaction-description"
              label="Description"
              value={field.state.value}
              changed={!field.state.meta.isDefaultValue}
              onChange={field.handleChange}
              onBlur={field.handleBlur}
            />
          )}
        </form.Field>
      </div>
      <SheetFooter className="flex-row justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onDone}
        >
          Cancel
        </Button>
        <form.Subscribe selector={state => [state.canSubmit, state.isSubmitting, state.isDefaultValue] as const}>
          {([canSubmit, isSubmitting, isDefaultValue]) => (
            <Button
              type="submit"
              disabled={!canSubmit || isSubmitting || isDefaultValue}
            >
              Save
            </Button>
          )}
        </form.Subscribe>
      </SheetFooter>
    </form>
  );
}

/** Splitter, split type and split value; clearing the splitter clears and disables the other two. */
function SplitFields({
  form, splitterOptions,
}: { form: TransactionForm;
  splitterOptions: { value: string;
    label: string; }[]; }) {
  return (
    <>
      <form.Field
        name="splitter"
        listeners={{
          onChange: ({
            value,
          }) => {
            if (value !== NONE_VALUE) return;
            form.setFieldValue("splitType", NONE_VALUE);
            form.setFieldValue("splitValue", undefined);
          },
        }}
      >
        {field => (
          <SelectField
            id="transaction-splitter"
            label="Split with"
            value={field.state.value}
            options={splitterOptions}
            changed={!field.state.meta.isDefaultValue}
            onChange={field.handleChange}
          />
        )}
      </form.Field>
      <form.Subscribe selector={state => state.values.splitter === NONE_VALUE}>
        {isUnsplit => (
          <div className="grid grid-cols-2 gap-2">
            <form.Field name="splitType">
              {field => (
                <SelectField
                  id="transaction-split-type"
                  label="Split type"
                  value={field.state.value}
                  options={SPLIT_TYPE_OPTIONS}
                  changed={!field.state.meta.isDefaultValue}
                  error={firstError(field.state.meta.errors)}
                  disabled={isUnsplit}
                  onChange={field.handleChange}
                />
              )}
            </form.Field>
            <form.Field name="splitValue">
              {field => (
                <NumberField
                  id="transaction-split-value"
                  label="Split value"
                  value={field.state.value}
                  changed={!field.state.meta.isDefaultValue}
                  error={firstError(field.state.meta.errors)}
                  disabled={isUnsplit}
                  onChange={field.handleChange}
                  onBlur={field.handleBlur}
                />
              )}
            </form.Field>
          </div>
        )}
      </form.Subscribe>
    </>
  );
}
