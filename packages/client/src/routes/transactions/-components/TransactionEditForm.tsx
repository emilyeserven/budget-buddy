import type { Entity, TransactionRow } from "@app/types";

import { DetailRow } from "./DetailRow";
import { SplitFields } from "./SplitFields";
import { useEditTransactionForm } from "./useEditTransactionForm";

import { SelectField, TextareaField, TextField } from "@/components/DraftFields";
import { Button } from "@/components/ui/button";
import { SheetFooter } from "@/components/ui/sheet";
import { useEntities } from "@/hooks/useEntities";
import { formatCurrency } from "@/lib/format";
import { fieldError } from "@/lib/formErrors";
import { groupSplitterOptions } from "@/lib/splits";

const NO_ENTITIES: Entity[] = [];

interface TransactionEditFormProps {
  transaction: TransactionRow;
  /** Leave edit mode — after a successful Save, or on Cancel (which discards the draft). */
  onDone: () => void;
}

/**
 * The details drawer in edit mode (issue #5): name, payee, split (Half / Full / Custom for one
 * splitter, Split Evenly or a share table for several — issue #35), URL and description are editable; the imported date, time, total and account stay
 * read-only. Changed fields are shaded until Save.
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
      // min-h-0 lets the fields scroll inside the full-height drawer while the footer stays put.
      className="flex min-h-0 flex-1 flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pb-2">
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
                error={fieldError(field.state.meta)}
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
                error={fieldError(field.state.meta)}
                onChange={field.handleChange}
              />
            )}
          </form.Field>
          <SplitFields
            form={form}
            transaction={transaction}
            splitterGroups={groupSplitterOptions(entities, transaction.owner, transaction.splits?.map(split => split.entity))}
          />
          <form.Field name="url">
            {field => (
              <TextField
                id="transaction-url"
                label="URL"
                type="url"
                value={field.state.value}
                changed={!field.state.meta.isDefaultValue}
                error={fieldError(field.state.meta)}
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
