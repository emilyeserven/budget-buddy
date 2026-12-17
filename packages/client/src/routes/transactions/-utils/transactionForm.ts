import type { ShareDraft } from "./splitShares";
import type { ComboboxGroup } from "@/components/MultiComboboxField";
import type {
  EditableTransactionField,
  Entity,
  EntityType,
  Transaction,
  TransactionRow,
  TransactionSplit,
  TransactionUpdate,
} from "@app/types";

import { SPLIT_TYPES } from "@app/types";
import { z } from "zod";

import {
  evenShares,
  isEvenSplit,
  round2,
  shareAmount,
  sharesAddUp,
} from "./splitShares";

import { formatCurrency } from "@/lib/format";

/** How the splitter's share is picked: a half or full preset, or a custom percentage. */
export const SPLIT_MODES = ["half", "full", "custom"] as const;
export type SplitMode = (typeof SPLIT_MODES)[number];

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
export function isValidSplitPercent(
  percent: number | undefined,
): percent is number {
  return percent !== undefined && percent > 0 && percent <= 100;
}

/** An optional link: blank, or an http(s) URL (other schemes, e.g. `javascript:`, are rejected). */
const optionalUrl = z.string().refine(
  value =>
    value.trim() === ""
    || z
      .url({
        protocol: /^https?$/,
      })
      .safeParse(value.trim()).success,
  "Enter a valid http(s) URL",
);

const shareSchema = z.object({
  entity: z.string(),
  type: z.enum(SPLIT_TYPES),
  value: z.number().optional(),
});

const baseSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  payee: z.string().min(1, "Payee is required"),
  description: z.string(),
  url: optionalUrl,
  /** Entity ids the transaction is split with, besides the owner. */
  splitters: z.array(z.string()),
  /** With one splitter: their share as Half / Full / a Custom percentage. */
  splitMode: z.enum(SPLIT_MODES),
  splitPercent: z.number().optional(),
  /** With several splitters: split the total evenly between them and the owner… */
  splitEvenly: z.boolean(),
  /** …or one share per person, the owner first. */
  shares: z.array(shareSchema),
});

type FormInput = z.input<typeof baseSchema>;

/** Several splitters with "Split Evenly" off: each share is entered in the table. */
export const isShareTableMode = (
  values: Pick<FormInput, "splitters" | "splitEvenly">,
) => values.splitters.length > 1 && !values.splitEvenly;

function checkSplitPercent(values: FormInput, ctx: z.RefinementCtx) {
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
}

/** Why a share's value isn't usable, if it isn't. */
function shareValueError({
  type, value,
}: ShareDraft): string | undefined {
  if (value === undefined) return "Enter a value";
  if (value < 0) return "Enter a positive value";
  if (type === "percent" && value > 100) return "Enter at most 100%";
  return undefined;
}

function checkShares(
  shares: readonly ShareDraft[],
  total: number,
  ctx: z.RefinementCtx,
) {
  const errors = shares.map(shareValueError);
  errors.forEach((message, index) => {
    if (message)
      ctx.addIssue({
        code: "custom",
        path: ["shares", index, "value"],
        message,
      });
  });
  const valuesAreUsable = errors.every(message => message === undefined);
  if (valuesAreUsable && !sharesAddUp(shares, total)) {
    ctx.addIssue({
      code: "custom",
      path: ["shares"],
      message: "The shares must add up to the transaction total",
    });
  }
}

/**
 * Form-level validation for a transaction with this total: a name and payee, an optional http(s)
 * URL, a percentage in (0, 100] for a custom one-person split, and, when several people split it
 * unevenly, a usable value per share with the shares adding up to the total.
 */
export function transactionFormSchema(total: number) {
  return baseSchema.superRefine((values, ctx) => {
    const isCustomSingle
      = values.splitters.length === 1 && values.splitMode === "custom";
    if (isCustomSingle) checkSplitPercent(values, ctx);
    if (isShareTableMode(values)) checkShares(values.shares, total, ctx);
  });
}

/**
 * The edit-transaction form's values: every field holds something an input or Radix Select can bind
 * to — an empty description or URL is `""`, and an unsplit transaction has no `splitters`.
 */
export type TransactionFormValues = FormInput;

/** A saved transaction plus the account owner, who keeps whatever share isn't split off. */
export type OwnedTransaction = Transaction & Pick<TransactionRow, "owner">;

type SplitValues = Pick<
  TransactionFormValues,
  "splitters" | "splitMode" | "splitPercent" | "splitEvenly" | "shares"
>;

/** The split mode/percentage a single splitter starts from once picked. */
export const DEFAULT_SPLIT: Pick<SplitValues, "splitMode" | "splitPercent"> = {
  splitMode: "half",
  splitPercent: undefined,
};

/** An unsplit transaction's split values: a second splitter starts out splitting evenly. */
const UNSPLIT: SplitValues = {
  splitters: [],
  ...DEFAULT_SPLIT,
  splitEvenly: true,
  shares: [],
};

/** A saved one-person share as Half / Full / Custom; a fixed amount becomes its percentage of the total. */
function singleSplitValues(
  split: TransactionSplit,
  total: number,
): Pick<SplitValues, "splitMode" | "splitPercent"> {
  if (split.type === "fixed") {
    return {
      splitMode: "custom",
      splitPercent:
        total === 0 ? undefined : round2((split.value / Math.abs(total)) * 100),
    };
  }
  if (split.value === 50) return DEFAULT_SPLIT;
  if (split.value === 100)
    return {
      splitMode: "full",
      splitPercent: undefined,
    };
  return {
    splitMode: "custom",
    splitPercent: split.value,
  };
}

/** The owner's share when a split doesn't list them: whatever the others leave, as a fixed amount. */
function ownerRemainder(
  owner: string,
  others: readonly TransactionSplit[],
  total: number,
): ShareDraft {
  const othersAmount = others.reduce(
    (sum, split) => sum + shareAmount(split, total),
    0,
  );
  return {
    entity: owner,
    type: "fixed",
    value: round2(Math.abs(total) - othersAmount),
  };
}

/** A saved split between several people as table shares, the owner first. */
function multiSplitValues(
  transaction: OwnedTransaction,
  splits: readonly TransactionSplit[],
  others: readonly TransactionSplit[],
): SplitValues {
  const ownerShare
    = splits.find(split => split.entity === transaction.owner)
      ?? ownerRemainder(transaction.owner, others, transaction.total);
  return {
    ...UNSPLIT,
    splitters: others.map(split => split.entity),
    splitEvenly:
      splits.length > others.length && isEvenSplit(splits, transaction.total),
    shares: [ownerShare, ...others].map(({
      entity, type, value,
    }) => ({
      entity,
      type,
      value,
    })),
  };
}

function toSplitValues(transaction: OwnedTransaction): SplitValues {
  const splits = transaction.splits ?? [];
  const others = splits.filter(split => split.entity !== transaction.owner);
  if (others.length === 0) return UNSPLIT;
  if (others.length > 1) return multiSplitValues(transaction, splits, others);
  return {
    ...UNSPLIT,
    splitters: [others[0].entity],
    ...singleSplitValues(others[0], transaction.total),
  };
}

/** The form's default values for a saved transaction. */
export function toFormValues(
  transaction: OwnedTransaction,
): TransactionFormValues {
  return {
    name: transaction.name,
    payee: transaction.payee,
    description: transaction.description ?? "",
    url: transaction.url ?? "",
    ...toSplitValues(transaction),
  };
}

/** A single splitter's share as a percentage of the total, or `undefined` when not one splitter or not yet entered. */
export function splitPercentOf(
  values: Pick<
    TransactionFormValues,
    "splitters" | "splitMode" | "splitPercent"
  >,
) {
  if (values.splitters.length !== 1) return undefined;
  return values.splitMode === "custom"
    ? values.splitPercent
    : PRESET_PERCENTS[values.splitMode];
}

/** Everyone sharing the transaction, the owner first. */
export const splitPeople = (owner: string, splitters: readonly string[]) => [
  owner,
  ...splitters,
];

/** The form's split as saved `splits`: one percentage share, the even split, or the table's shares. */
export function toSplits(
  values: TransactionFormValues,
  owner: string,
  total: number,
): TransactionSplit[] | undefined {
  const {
    splitters,
  } = values;
  if (splitters.length === 0) return undefined;
  if (splitters.length === 1) {
    return [
      {
        entity: splitters[0],
        type: "percent",
        value: splitPercentOf(values) ?? 0,
      },
    ];
  }
  if (values.splitEvenly)
    return evenShares(total, splitPeople(owner, splitters));
  return values.shares.map(share => ({
    entity: share.entity,
    type: share.type,
    value: share.value ?? 0,
  }));
}

/** The form values as `Transaction` fields: text trimmed, blanks unset, the split as `splits`. */
function toTransactionFields(
  original: OwnedTransaction,
  values: TransactionFormValues,
): Pick<Transaction, EditableTransactionField> {
  return {
    name: values.name.trim(),
    payee: values.payee,
    description: values.description.trim() || undefined,
    url: values.url.trim() || undefined,
    splits: toSplits(values, original.owner, original.total),
  };
}

/** Whether the split inputs differ from the saved split (compared via the form, so an untouched fixed split survives). */
function isSplitEdited(
  original: OwnedTransaction,
  values: TransactionFormValues,
): boolean {
  const saved = toSplits(
    toFormValues(original),
    original.owner,
    original.total,
  );
  return (
    JSON.stringify(saved)
    !== JSON.stringify(toSplits(values, original.owner, original.total))
  );
}

/**
 * A minimal update: only the fields that differ from the saved transaction. A cleared field is sent
 * as `undefined`, which the store treats as "unset". The split is only rewritten when it was edited,
 * so an untouched fixed-amount split is left as it is.
 */
export function toTransactionUpdate(
  original: OwnedTransaction,
  values: TransactionFormValues,
): TransactionUpdate {
  const fields = toTransactionFields(original, values);
  const changed = (Object.keys(fields) as EditableTransactionField[])
    .filter(field =>
      field === "splits"
        ? isSplitEdited(original, values)
        : fields[field] !== original[field])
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
  splitterName,
  ownerName,
  percent,
  total,
}: SplitSummaryInput): string {
  const amount = (Math.abs(total) * percent) / 100;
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
 * don't split with yourself) unless they're already a saved splitter, so that split still shows.
 */
export function groupSplitterOptions(
  entities: readonly Entity[],
  ownerId: string,
  savedSplitters: readonly string[] = [],
): ComboboxGroup[] {
  const candidates = [...entities]
    .filter(
      entity => entity.id !== ownerId || savedSplitters.includes(entity.id),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  return GROUP_ORDER.map(heading => ({
    heading,
    options: candidates
      .filter(entity => SPLITTER_GROUPS[entity.type] === heading)
      .map(entity => ({
        value: entity.id,
        label: entity.name,
      })),
  })).filter(group => group.options.length > 0);
}
