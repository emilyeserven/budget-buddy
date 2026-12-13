import type { CsvIngestResult, CsvPreview, Transaction, TransactionRow } from "@app/types";

import { MOCK_CSV_PREVIEW, MOCK_TRANSACTIONS } from "@/lib/mockData";
import { getAccounts } from "@/lib/mockData/accountStore";
import { getEntityName } from "@/lib/mockData/entityStore";

/**
 * Transactions + CSV import API — MOCKED (issue #1). Every call resolves static dummy data from
 * `lib/mockData/`; uploaded files are never read and nothing is persisted. The function
 * signatures mirror the eventual server API so only this module changes when real endpoints land.
 */

/** Resolve a transaction's foreign keys into display names (server-side work once there's a server). */
function toRow(transaction: Transaction): TransactionRow {
  return {
    ...transaction,
    accountName: getAccounts().find(account => account.id === transaction.account)?.name ?? "Unknown account",
    payeeName: getEntityName(transaction.payee) ?? "Unknown payee",
    splitterName: getEntityName(transaction.splitter),
  };
}

export const transactionsApi = {
  list: async (): Promise<TransactionRow[]> => MOCK_TRANSACTIONS.map(toRow),
  previewCsv: async (_file: File): Promise<CsvPreview> => MOCK_CSV_PREVIEW,
  ingestCsv: async (_file: File, _csvFormatId: string): Promise<CsvIngestResult> => ({
    imported: MOCK_CSV_PREVIEW.rows.length,
  }),
};
