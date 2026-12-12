import type { CsvIngestResult, CsvPreview, Entity, Transaction, TransactionRow } from "@app/types";

import { MOCK_ACCOUNTS } from "@/lib/mockData/accounts";
import { MOCK_CSV_PREVIEW } from "@/lib/mockData/csvPreview";
import { MOCK_ENTITIES } from "@/lib/mockData/entities";
import { MOCK_TRANSACTIONS } from "@/lib/mockData/transactions";

/**
 * Transactions + CSV import API — MOCKED (issue #1). Every call resolves static dummy data from
 * `lib/mockData/`; uploaded files are never read and nothing is persisted. The function
 * signatures mirror the eventual server API so only this module changes when real endpoints land.
 */

const entityName = (id: string | undefined): string | undefined =>
  MOCK_ENTITIES.find((entity: Entity) => entity.id === id)?.name;

/** Resolve a transaction's foreign keys into display names (server-side work once there's a server). */
function toRow(transaction: Transaction): TransactionRow {
  return {
    ...transaction,
    accountName: MOCK_ACCOUNTS.find(account => account.id === transaction.account)?.name ?? "Unknown account",
    payeeName: entityName(transaction.payee) ?? "Unknown payee",
    splitterName: entityName(transaction.splitter),
  };
}

export const transactionsApi = {
  list: async (): Promise<TransactionRow[]> => MOCK_TRANSACTIONS.map(toRow),
  previewCsv: async (_file: File): Promise<CsvPreview> => MOCK_CSV_PREVIEW,
  ingestCsv: async (_file: File): Promise<CsvIngestResult> => ({
    imported: MOCK_CSV_PREVIEW.rows.length,
  }),
};
