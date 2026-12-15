import type { ComboboxGroup } from "@/components/ComboboxField";
import type { EditableTransactionField, Entity, EntityType, Transaction, TransactionUpdate } from "@app/types";

import { z } from "zod";

import { formatCurrency } from "@/lib/format";
import { NONE_VALUE, fromSelect } from "@/lib/selectOptions";

/** How the splitter's share is picked: a half or full preset, or a custom percentage. */
export const SPLIT_MODES = ["half", "full", "custom"] as const;
export type SplitMode = typeof SPLIT_MODES[number];

export const SPLIT_MODE_LABELS: Record<SplitMode, string> = {
  half: "Half",
  full: "Full",
  custom: "Custom",
};

const PRESET_PERCENTS: Record<Exclude<SplitMode, "custom">, number> = {
  half: 50,
  full: 100,
};

/** Whether a custom split percentage is usable: above 0 and at most 100. */
export function isValidSplitPercent(percent: number | undefined): percent is number {
  return percent !== undefined && percent > 0 && percent <= 100;
}

/** An optional link: blank, or an http(s) URL (other schemes, e.g. `javascript:`, are rejected). */
const optionalUrl = z.string().refine(
  value => value.trim() === "" || z.url({
    protocol: /^https?$/,
  }).safeParse(value.trim()).success,
  "Enter a valid http(s) URL",
);

/**
 * Form-level validation: a name and payee, an optional http(s) URL, plus a percentage in (0, 100]
 * for a custom split.
 */
export const transactionFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  payee: z.string().min(1, "Payee is required"),
  description: z.string(),
  url: optionalUrl,
  splitter: z.string(),
  splitMode: z.enum(SPLIT_MODES),
  splitPercent: z.number().optional(),
}).superRefine((values, ctx) => {
  const needsPercent = values.splitter !== NONE_VALUE && values.splitMode === "custom";
  if (!needsPercent) return;
  const {
    splitPercent,
  } = values;
  if (splitPercent === undefined) {
    ctx.addIssue({
      code: "custom",
      path: ["splitPercent"],
      message: "Enter a split percentage",
    });
    return;
  }
  if (!isValidSplitPercent(splitPercent)) {
    ctx.addIssue({
      code: "custom",
      path: ["splitPercent"],
      message: "Enter a percentage above 0 and up to 100",
    });
  }
});

/**
 * The edit-transaction form's values: every field holds something an input or Radix Select can bind
 * to — optional ids use the {@link NONE_VALUE} sentinel and an empty description or URL is `""`.
 */
export type TransactionFormValues = z.input<typeof transactionFormSchema>;

type SplitValues = Pick<TransactionFormValues, "splitMode" | "splitPercent">;

/** The split mode/percentage an unsplit transaction starts from once a splitter is picked. */
export const DEFAULT_SPLIT: SplitValues = {
  splitMode: "half",
  splitPercent: undefined,
};

const round2 = (value: number) => Math.round(value * 100) / 100;

/** A saved split as the splitter's percentage of the total; a fixed amount is converted. */
function savedSplitPercent(transaction: Transaction): number | undefined {
  const {
    splitType, splitValue, total,
  } = transaction;
  if (splitValue === undefined) return undefined;
  if (splitType !== "fixed") return splitValue;
  return total === 0 ? undefined : round2(splitValue / Math.abs(total) * 100);
}

function toSplitValues(transaction: Transaction): SplitValues {
  if (!transaction.splitter) return DEFAULT_SPLIT;
  const percent = savedSplitPercent(transaction);
  if (transaction.splitType === "percent" && percent === 50) return DEFAULT_SPLIT;
  if (transaction.splitType === "percent" && percent === 100) {
    return {
      splitMode: "full",
      splitPercent: undefined,
    };
  }
  return {
    splitMode: "custom",
    splitPercent: percent,
  };
}

/** The form's default values for a saved transaction. */
export function toFormValues(transaction: Transaction): TransactionFormValues {
  return {
    name: transaction.name,
    payee: transaction.payee,
    description: transaction.description ?? "",
    url: transaction.url ?? "",
    splitter: transaction.splitter ?? NONE_VALUE,
    ...toSplitValues(transaction),
  };
}

/** The splitter's share as a percentage of the total, or `undefined` when unsplit or not yet entered. */
export function splitPercentOf(values: Pick<TransactionFormValues, "splitter" | "splitMode" | "splitPercent">) {
  if (values.splitter === NONE_VALUE) return undefined;
  return values.splitMode === "custom" ? values.splitPercent : PRESET_PERCENTS[values.splitMode];
}

/** The form values as `Transaction` fields: sentinels unset, text trimmed, split dropped when unsplit. */
function toTransactionFields(values: TransactionFormValues): Pick<Transaction, EditableTransactionField> {
  const splitter = fromSelect(values.splitter);
  return {
    name: values.name.trim(),
    payee: values.payee,
    description: values.description.trim() || undefined,
    url: values.url.trim() || undefined,
    splitter,
    splitType: splitter ? "percent" : undefined,
    splitValue: splitPercentOf(values),
  };
}

const SPLIT_FIELDS = ["splitter", "splitType", "splitValue"] as const satisfies EditableTransactionField[];

/** Whether the split inputs differ from the saved split (compared as form values, so a fixed split survives). */
function isSplitEdited(original: Transaction, values: TransactionFormValues): boolean {
  const saved = toFormValues(original);
  return saved.splitter !== values.splitter
    || splitPercentOf(saved) !== splitPercentOf(values);
}

/**
 * A minimal update: only the fields that differ from the saved transaction. A cleared field is sent
 * as `undefined`, which the store treats as "unset". The split is only rewritten (as a percentage)
 * when it was edited, so an untouched fixed-amount split is left as it is.
 */
export function toTransactionUpdate(original: Transaction, values: TransactionFormValues): TransactionUpdate {
  const fields = toTransactionFields(values);
  const splitEdited = isSplitEdited(original, values);
  const changed = (Object.keys(fields) as EditableTransactionField[])
    .filter(field => splitEdited || !(SPLIT_FIELDS as readonly string[]).includes(field))
    .filter(field => fields[field] !== original[field])
    .map(field => [field, fields[field]]);
  return {
    id: original.id,
    ...Object.fromEntries(changed),
  };
}

interface SplitSummaryInput {
  splitterName: string;
  ownerName: string;
  percent: number;
  total: number;
}

/** The split as a sentence, e.g. `Alex owes Sam 50% ($42.25)`. */
export function splitSummary({
  splitterName, ownerName, percent, total,
}: SplitSummaryInput): string {
  const amount = Math.abs(total) * percent / 100;
  return `${splitterName} owes ${ownerName} ${percent}% (${formatCurrency(amount)})`;
}

const SPLITTER_GROUPS: Record<EntityType, string> = {
  household: "Household",
  friend: "Friends",
  commercial: "Others",
  institution: "Others",
};

const GROUP_ORDER = ["Household", "Friends", "Others"];

/**
 * Splitter options grouped Household → Friends → Others, sorted by name. The owner is left out (you
 * don't split with yourself) unless they're already the saved splitter, so that split still shows.
 */
export function groupSplitterOptions(entities: readonly Entity[], ownerId: string, savedSplitter?: string): ComboboxGroup[] {
  const candidates = [...entities]
    .filter(entity => entity.id !== ownerId || entity.id === savedSplitter)
    .sort((a, b) => a.name.localeCompare(b.name));
  return GROUP_ORDER
    .map(heading => ({
      heading,
      options: candidates
        .filter(entity => SPLITTER_GROUPS[entity.type] === heading)
        .map(entity => ({
          value: entity.id,
          label: entity.name,
        })),
    }))
    .filter(group => group.options.length > 0);
}
