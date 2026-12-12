/** CSV formats — how an institution's or account's CSV export maps onto transaction fields. */

/** Transaction fields a CSV column can map to. `datetime` is split into `date` + `time`. */
export const TRANSACTION_COLUMNS = ["name", "date", "time", "datetime", "total", "description", "payee"] as const;
export type TransactionColumn = typeof TRANSACTION_COLUMNS[number];

export interface CsvColumnMapping {
  columnIndex: number;
  /** A known transaction field, or a free-form column name. */
  transactionCol: TransactionColumn | (string & {});
}

export interface CsvFormat {
  id: string;
  name: string;
  /** Entity id of the institution exporting this format. */
  institution?: string;
  /** Account id exporting this format. */
  account?: string;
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
