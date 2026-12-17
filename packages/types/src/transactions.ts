/** Transactions — a single charge on an account, optionally split between several entities. */

import type { SplitType } from "./entities.js";

export interface Transaction {
  id: string;
  name: string;
  /** Calendar date, `YYYY-MM-DD`. */
  date: string;
  /** Time of day, `HH:mm:ss`. */
  time: string;
  total: number;
  /** Account id that owns the transaction. */
  account: string;
  description?: string;
  /** A link for the transaction, e.g. its order page or receipt (http/https only). */
  url?: string;
  /**
   * Who pays what share. The account owner keeps whatever isn't listed, so a one-person split is just
   * that person's share; a split between several people lists the owner too.
   */
  splits?: TransactionSplit[];
  /** Entity id that charged the transaction. */
  payee: string;
}

/** One person's share of a transaction: a percentage of its total, or a fixed amount. */
export interface TransactionSplit {
  /** Entity id of the person paying this share. */
  entity: string;
  type: SplitType;
  value: number;
}

/**
 * The amount a share works out to: a percentage of the total, or its fixed amount. Always positive:
 * a split shares the total without its sign. A blank value (while editing) counts as nothing.
 */
export function shareAmount(
  share: Pick<TransactionSplit, "type"> & { value?: number },
  total: number,
): number {
  if (share.value === undefined) return 0;
  return share.type === "percent"
    ? (Math.abs(total) * share.value) / 100
    : share.value;
}

/** A split share with its entity's name resolved. */
export interface TransactionSplitRow extends TransactionSplit {
  entityName: string;
}

/** A transaction with its account/payee/splitter names resolved, ready to render in a table. */
export interface TransactionRow extends Transaction {
  accountName: string;
  /** Entity id of the account's owner — a transaction is owned by whoever owns its account. */
  owner: string;
  /** Display name of the account's owner. */
  ownerName: string;
  payeeName: string;
  splits?: TransactionSplitRow[];
}

/** Transaction fields a user can edit; the imported ones (date, time, total, account) are fixed. */
export type EditableTransactionField = "name" | "payee" | "description" | "url" | "splits";

/** A partial edit of one transaction, keyed by id. */
export type TransactionUpdate = Pick<Transaction, "id"> & Partial<Pick<Transaction, EditableTransactionField>>;
