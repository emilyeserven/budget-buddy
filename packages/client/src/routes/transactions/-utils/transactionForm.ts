import type { EditableTransactionField, SplitType, Transaction, TransactionUpdate } from "@app/types";

import { z } from "zod";

import { NONE_VALUE, fromSelect } from "@/lib/selectOptions";

/** Form-level validation: a name and payee, plus a split type and value once there's a splitter. */
export const transactionFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  payee: z.string().min(1, "Payee is required"),
  description: z.string(),
  splitter: z.string(),
  splitType: z.string(),
  splitValue: z.number().optional(),
}).superRefine((values, ctx) => {
  if (values.splitter === NONE_VALUE) return;
  if (values.splitType === NONE_VALUE) {
    ctx.addIssue({
      code: "custom",
      path: ["splitType"],
      message: "Choose a split type",
    });
  }
  if (values.splitValue === undefined) {
    ctx.addIssue({
      code: "custom",
      path: ["splitValue"],
      message: "Enter a split value",
    });
  }
});

/**
 * The edit-transaction form's values: every field holds something an input or Radix Select can bind
 * to — optional ids/unions use the {@link NONE_VALUE} sentinel and an empty description is `""`.
 */
export type TransactionFormValues = z.input<typeof transactionFormSchema>;

/** The form's default values for a saved transaction. */
export function toFormValues(transaction: Transaction): TransactionFormValues {
  return {
    name: transaction.name,
    payee: transaction.payee,
    description: transaction.description ?? "",
    splitter: transaction.splitter ?? NONE_VALUE,
    splitType: transaction.splitType ?? NONE_VALUE,
    splitValue: transaction.splitValue,
  };
}

/** The form values as `Transaction` fields: sentinels unset, text trimmed, split dropped when unsplit. */
function toTransactionFields(values: TransactionFormValues): Pick<Transaction, EditableTransactionField> {
  const splitter = fromSelect(values.splitter);
  return {
    name: values.name.trim(),
    payee: values.payee,
    description: values.description.trim() || undefined,
    splitter,
    splitType: splitter ? fromSelect<SplitType>(values.splitType) : undefined,
    splitValue: splitter ? values.splitValue : undefined,
  };
}

/**
 * A minimal update: only the fields that differ from the saved transaction. A cleared field is sent
 * as `undefined`, which the store treats as "unset".
 */
export function toTransactionUpdate(original: Transaction, values: TransactionFormValues): TransactionUpdate {
  const fields = toTransactionFields(values);
  const changed = (Object.keys(fields) as EditableTransactionField[])
    .filter(field => fields[field] !== original[field])
    .map(field => [field, fields[field]]);
  return {
    id: original.id,
    ...Object.fromEntries(changed),
  };
}
