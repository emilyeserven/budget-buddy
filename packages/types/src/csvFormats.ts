/** CSV formats — how an institution's or account's CSV export maps onto transaction fields. */

/** Transaction fields a CSV column can map to. `datetime` is split into `date` + `time`. */
export const TRANSACTION_COLUMNS = ["name", "date", "time", "datetime", "total", "description", "payee"] as const;
export type TransactionColumn = typeof TRANSACTION_COLUMNS[number];

/** What a CSV column holds: a known transaction field, or `arbitrary` for any other column. */
export const CSV_COLUMN_TYPES = [...TRANSACTION_COLUMNS, "arbitrary"] as const;
export type CsvColumnType = typeof CSV_COLUMN_TYPES[number];

export interface CsvColumnMapping {
  columnIndex: number;
  colType: CsvColumnType;
  /** The column's header text, or `null` when the header cell is blank. */
  colLabel: string | null;
}

export interface CsvFormat {
  id: string;
  name: string;
  /** Entity id of the institution exporting this format. */
  institution: string;
  /** Account id exporting this format. */
  account: string;
  /** One entry per CSV column, in file order — unmapped columns are `arbitrary`. */
  columnMap?: CsvColumnMapping[];
}

/** The first rows of an uploaded CSV: its header row plus the leading data rows. */
export interface CsvPreview {
  columns: string[];
  rows: string[][];
}

/** Result of ingesting a CSV. */
export interface CsvIngestResult {
  imported: number;
}
