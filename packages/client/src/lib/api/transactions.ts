import type { CsvIngestResult, CsvPreview, Transaction, TransactionRow, TransactionUpdate } from "@app/types";

import { MOCK_ACCOUNTS, MOCK_CSV_PREVIEW } from "@/lib/mockData";
import { getEntityName } from "@/lib/mockData/entityStore";
import { getTransactions, updateTransaction } from "@/lib/mockData/transactionStore";

/**
 * Transactions + CSV import API — MOCKED (issue #1). Transactions are read from and edited in the
 * in-memory store in `lib/mockData/transactionStore.ts` (issue #5), which resets on reload; uploaded
 * files are never read and the CSV preview/ingest results are static dummy data. The function
 * signatures mirror the eventual server API so only this module changes when real endpoints land.
 */

/** Resolve a transaction's foreign keys into display names (server-side work once there's a server). */
function toRow(transaction: Transaction): TransactionRow {
  const account = MOCK_ACCOUNTS.find(candidate => candidate.id === transaction.account);
  return {
    ...transaction,
    accountName: account?.name ?? "Unknown account",
    owner: account?.owner ?? "",
    ownerName: getEntityName(account?.owner) ?? "Unknown owner",
    payeeName: getEntityName(transaction.payee) ?? "Unknown payee",
    splits: transaction.splits?.map(split => ({
      ...split,
      entityName: getEntityName(split.entity) ?? "Unknown",
    })),
  };
}

export const transactionsApi = {
  list: async (): Promise<TransactionRow[]> => getTransactions().map(toRow),
  update: async (update: TransactionUpdate): Promise<TransactionRow> => {
    const transaction = updateTransaction(update);
    if (!transaction) throw new Error("Transaction not found");
    return toRow(transaction);
  },
  previewCsv: async (_file: File): Promise<CsvPreview> => MOCK_CSV_PREVIEW,
  ingestCsv: async (_file: File, _csvFormatId: string): Promise<CsvIngestResult> => ({
    imported: MOCK_CSV_PREVIEW.rows.length,
  }),
};
