import type { Account, CsvColumnMapping, CsvFormat, Entity, TransactionColumn } from "@app/types";

/** A column-mapping dropdown's value: a transaction field, or `skip` to leave the column out. */
export type ColumnSelection = TransactionColumn | "skip";

export const SKIP_COLUMN = "skip" satisfies ColumnSelection;

/** Fallback name for a new format that has no name, account, or institution. */
export const FALLBACK_FORMAT_NAME = "Custom format";

const nameById = (list: { id: string;
  name: string; }[], id: string | undefined): string | undefined =>
  id ? list.find(entry => entry.id === id)?.name : undefined;

/** Who exports a format, for display: its account's name, else its institution's, else undefined. */
export function formatSourceName(
  format: Pick<CsvFormat, "account" | "institution">,
  entities: Entity[],
  accounts: Account[],
): string | undefined {
  return nameById(accounts, format.account) ?? nameById(entities, format.institution);
}

/**
 * The name a new format is saved under: the typed name when there is one, else the account's or
 * institution's name (issue #15), else {@link FALLBACK_FORMAT_NAME}.
 */
export function defaultFormatName(
  name: string,
  source: Pick<CsvFormat, "account" | "institution">,
  entities: Entity[],
  accounts: Account[],
): string {
  return name.trim() || formatSourceName(source, entities, accounts) || FALLBACK_FORMAT_NAME;
}

/**
 * Why a column mapping can't be saved yet, or `undefined` when it can. A usable format needs a date
 * (`date` or `datetime`) and a `total`, maps each field at most once, and never mixes `datetime`
 * with `date`/`time`.
 */
export function columnMapProblem(selections: ColumnSelection[]): string | undefined {
  const mapped = selections.filter(selection => selection !== SKIP_COLUMN);
  const duplicate = mapped.find((selection, index) => mapped.indexOf(selection) !== index);
  if (duplicate) return `"${duplicate}" is mapped to more than one column`;
  const has = (field: TransactionColumn) => mapped.includes(field);
  if (has("datetime") && (has("date") || has("time"))) return "Map either datetime or date/time, not both";
  if (!has("date") && !has("datetime")) return "Map a date or datetime column";
  if (!has("total")) return "Map a total column";
  return undefined;
}

/** Turn one dropdown selection per CSV column into a `columnMap`, dropping skipped columns. */
export function buildColumnMap(selections: ColumnSelection[]): CsvColumnMapping[] {
  return selections.flatMap((transactionCol, columnIndex) =>
    transactionCol === SKIP_COLUMN
      ? []
      : [{
        columnIndex,
        transactionCol,
      }]);
}
