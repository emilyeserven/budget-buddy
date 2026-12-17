import type { FilterOption } from "@/lib/filterOptions";
import type { AccountRow, Entity, SplitRule, SplitRuleConditions, SplitRuleCreate } from "@app/types";

import { z } from "zod";

import { optionsFrom } from "@/lib/filterOptions";
import { formatCurrency } from "@/lib/format";
import { firstError } from "@/lib/formErrors";
import { NONE_VALUE } from "@/lib/selectOptions";
import { SPLIT_MODES, SPLIT_MODE_LABELS, isValidSplitPercent, percentForMode } from "@/lib/splits";

/** The condition fields, in display order. */
export const CONDITION_FIELDS = ["owners", "payees", "accounts", "institutions"] as const satisfies (keyof SplitRuleConditions)[];
export type ConditionField = typeof CONDITION_FIELDS[number];

export const CONDITION_LABELS: Record<ConditionField, string> = {
  owners: "Account owner",
  payees: "Payee",
  accounts: "Account",
  institutions: "Institution",
};

const conditionsSchema = z.object({
  owners: z.array(z.string()),
  payees: z.array(z.string()),
  accounts: z.array(z.string()),
  institutions: z.array(z.string()),
}).refine(
  conditions => CONDITION_FIELDS.some(field => conditions[field].length > 0),
  "Add at least one condition",
);

/**
 * Validation for a new rule: a name, at least one condition value, someone to split with, and a
 * percentage in (0, 100] for a custom split.
 */
export const splitRuleFormSchema = z.object({
  name: z.string().trim().min(1, "Rule name is required"),
  conditions: conditionsSchema,
  splitter: z.string().refine(value => value !== NONE_VALUE, "Choose who to split with"),
  splitMode: z.enum(SPLIT_MODES),
  splitPercent: z.number().optional(),
}).superRefine((values, ctx) => {
  if (values.splitMode !== "custom" || isValidSplitPercent(values.splitPercent)) return;
  ctx.addIssue({
    code: "custom",
    path: ["splitPercent"],
    message: values.splitPercent === undefined
      ? "Enter a split percentage"
      : "Enter a percentage above 0 and up to 100",
  });
});

/** The add-rule form's values; an unpicked splitter is the {@link NONE_VALUE} sentinel. */
export type SplitRuleFormValues = z.input<typeof splitRuleFormSchema>;

export const EMPTY_RULE_FORM: SplitRuleFormValues = {
  name: "",
  conditions: {
    owners: [],
    payees: [],
    accounts: [],
    institutions: [],
  },
  splitter: NONE_VALUE,
  splitMode: "half",
  splitPercent: undefined,
};

/** Valid form values as a new rule, saved as a percentage split like the transaction drawer. */
export function toSplitRuleCreate(values: SplitRuleFormValues): SplitRuleCreate {
  return {
    name: values.name.trim(),
    conditions: structuredClone(values.conditions),
    splitter: values.splitter,
    splitType: "percent",
    splitValue: percentForMode(values.splitMode, values.splitPercent) ?? 0,
  };
}

/**
 * The one splitter a rule keeps, from a multi-select's new picks: the newly added person, the current
 * one while still picked, or {@link NONE_VALUE} once cleared.
 */
export function singlePick(current: string, picked: readonly string[]): string {
  const added = picked.find(value => value !== current);
  if (added !== undefined) return added;
  return picked.includes(current) ? current : NONE_VALUE;
}

/**
 * A field's validation message: once the user has changed it, or for every field after a submit
 * attempt (so an untouched required field is flagged when Create is clicked).
 */
export function ruleFieldError(meta: { isDirty: boolean;
  errors: readonly unknown[]; }, submitted: boolean): string | undefined {
  return meta.isDirty || submitted ? firstError(meta.errors) : undefined;
}

/** The rule's share: `Half`, `Full`, a percentage such as `35%`, or a fixed amount. */
export function formatShare(rule: Pick<SplitRule, "splitType" | "splitValue">): string {
  if (rule.splitType === "fixed") return formatCurrency(rule.splitValue);
  if (rule.splitValue === 50) return SPLIT_MODE_LABELS.half;
  if (rule.splitValue === 100) return SPLIT_MODE_LABELS.full;
  return `${rule.splitValue}%`;
}

/** Each non-empty condition as `Label: Name, Name`, ids resolved against entities and accounts. */
export function describeConditions(
  conditions: SplitRuleConditions,
  entities: readonly Pick<Entity, "id" | "name">[],
  accounts: readonly Pick<AccountRow, "id" | "name">[],
): string[] {
  const names = new Map([...entities, ...accounts].map(entry => [entry.id, entry.name]));
  return CONDITION_FIELDS
    .filter(field => conditions[field].length > 0)
    .map(field => `${CONDITION_LABELS[field]}: ${conditions[field].map(id => names.get(id) ?? "Unknown").join(", ")}`);
}

/** Each condition's options, sorted by name: owners of an account, non-institution payees, accounts, institutions. */
export function conditionOptions(entities: readonly Entity[], accounts: readonly AccountRow[]): Record<ConditionField, FilterOption[]> {
  const entityOptions = (keep: (entity: Entity) => boolean) =>
    optionsFrom(entities.filter(keep), entity => entity.id, entity => entity.name);
  return {
    owners: optionsFrom(accounts, account => account.owner, account => account.ownerName),
    payees: entityOptions(entity => entity.type !== "institution"),
    accounts: optionsFrom(accounts, account => account.id, account => account.name),
    institutions: entityOptions(entity => entity.type === "institution"),
  };
}

/** A rule ready for the Split rules table: names resolved, share formatted. */
export interface SplitRuleListRow {
  id: string;
  name: string;
  /** One `Label: Name, Name` line per non-empty condition. */
  conditions: string[];
  splitterName: string;
  share: string;
}

export function toListRows(
  rules: readonly SplitRule[],
  entities: readonly Entity[],
  accounts: readonly AccountRow[],
): SplitRuleListRow[] {
  return rules.map(rule => ({
    id: rule.id,
    name: rule.name,
    conditions: describeConditions(rule.conditions, entities, accounts),
    splitterName: entities.find(entity => entity.id === rule.splitter)?.name ?? "Unknown",
    share: formatShare(rule),
  }));
}

const AND_LIST = new Intl.ListFormat("en", {
  type: "conjunction",
});

/** The picked labels of one condition joined as "A and B" / "A, B, and C"; undefined when none is picked. */
function joinPicked(ids: readonly string[], options: readonly FilterOption[]): string | undefined {
  if (ids.length === 0) return undefined;
  return AND_LIST.format(ids.map(id => options.find(option => option.value === id)?.label ?? "Unknown"));
}

/** The account part, e.g. " when charged to the Checking account from Maple Bank owned by Me", or "". */
function accountClause(conditions: SplitRuleConditions, options: Record<ConditionField, FilterOption[]>): string {
  const accounts = joinPicked(conditions.accounts, options.accounts);
  const institutions = joinPicked(conditions.institutions, options.institutions);
  const owners = joinPicked(conditions.owners, options.owners);
  const hasAccountQualifier = [accounts, institutions, owners].some(part => part !== undefined);
  if (!hasAccountQualifier) return "";
  const plural = conditions.accounts.length > 1 ? "s" : "";
  const target = accounts ? `the ${accounts} account${plural}` : "accounts";
  const from = institutions ? ` from ${institutions}` : "";
  const ownedBy = owners ? ` owned by ${owners}` : "";
  return ` when charged to ${target}${from}${ownedBy}`;
}

/**
 * What a rule's conditions match, as a sentence — e.g. "This rule will match transactions from Corner
 * Cafe and StreamBox when charged to accounts owned by Me." Undefined while no condition is picked.
 */
export function describeRuleMatch(conditions: SplitRuleConditions, options: Record<ConditionField, FilterOption[]>): string | undefined {
  const hasAnyCondition = CONDITION_FIELDS.some(field => conditions[field].length > 0);
  if (!hasAnyCondition) return undefined;
  const payees = joinPicked(conditions.payees, options.payees);
  const from = payees ? ` from ${payees}` : "";
  return `This rule will match transactions${from}${accountClause(conditions, options)}.`;
}
