import type {
  Account,
  CsvColumnMapping,
  CsvColumnType,
  CsvFormat,
  Entity,
  TransactionColumn,
} from "@app/types";

/** A column-mapping dropdown's default: the column is kept, but isn't a known transaction field. */
export const ARBITRARY_COLUMN = "arbitrary" satisfies CsvColumnType;

/** Fallback name for a new format that has no name, account, or institution. */
export const FALLBACK_FORMAT_NAME = "Custom format";

const nameById = (
  list: { id: string;
    name: string; }[],
  id: string | undefined,
): string | undefined =>
  id ? list.find(entry => entry.id === id)?.name : undefined;

/**
 * The display names of a format's institution and account, each undefined when unknown. With no
 * institution of its own, the format takes its account's managing institution.
 */
export function formatSourceNames(
  format: Partial<Pick<CsvFormat, "account" | "institution">>,
  entities: Entity[],
  accounts: Account[],
): { institution?: string;
  account?: string; } {
  const account = accounts.find(entry => entry.id === format.account);
  return {
    institution: nameById(entities, format.institution ?? account?.institution),
    account: account?.name,
  };
}

/**
 * The name a new format is saved under — users never type one: its account's name, else its
 * institution's, else {@link FALLBACK_FORMAT_NAME}.
 */
export function defaultFormatName(
  source: Partial<Pick<CsvFormat, "account" | "institution">>,
  entities: Entity[],
  accounts: Account[],
): string {
  const names = formatSourceNames(source, entities, accounts);
  return names.account || names.institution || FALLBACK_FORMAT_NAME;
}

/**
 * Why a column mapping can't be saved yet, or `undefined` when it can. A usable format needs a date
 * (`date` or `datetime`) and a `total`, maps each known field at most once (any number of columns
 * may be `arbitrary`), and never mixes `datetime` with `date`/`time`.
 */
export function columnMapProblem(
  selections: CsvColumnType[],
): string | undefined {
  const mapped = selections.filter(
    selection => selection !== ARBITRARY_COLUMN,
  );
  const duplicate = mapped.find(
    (selection, index) => mapped.indexOf(selection) !== index,
  );
  if (duplicate) return `"${duplicate}" is mapped to more than one column`;
  const has = (field: TransactionColumn) => mapped.includes(field);
  const mixesDatetimeWithDateOrTime
    = has("datetime") && (has("date") || has("time"));
  if (mixesDatetimeWithDateOrTime)
    return "Map either datetime or date/time, not both";
  if (!has("date") && !has("datetime")) return "Map a date or datetime column";
  if (!has("total")) return "Map a total column";
  return undefined;
}

/**
 * Turn one dropdown selection per CSV column into a `columnMap` with an entry for every column,
 * labelled with its header text (`null` when the header is blank).
 */
export function buildColumnMap(
  selections: CsvColumnType[],
  headers: string[],
): CsvColumnMapping[] {
  return selections.map((colType, columnIndex) => ({
    columnIndex,
    colType,
    colLabel: headers[columnIndex]?.trim() || null,
  }));
}
