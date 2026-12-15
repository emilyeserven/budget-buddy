/** Transactions — a single charge on an account, optionally split with one other entity. */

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
  /** Entity id the transaction is split with. */
  splitter?: string;
  splitType?: SplitType;
  splitValue?: number;
  /** Entity id that charged the transaction. */
  payee: string;
}

/** A transaction with its account/payee/splitter names resolved, ready to render in a table. */
export interface TransactionRow extends Transaction {
  accountName: string;
  /** Entity id of the account's owner — a transaction is owned by whoever owns its account. */
  owner: string;
  /** Display name of the account's owner. */
  ownerName: string;
  payeeName: string;
  splitterName?: string;
}

/** Transaction fields a user can edit; the imported ones (date, time, total, account) are fixed. */
export type EditableTransactionField = "name" | "payee" | "description" | "url" | "splitter" | "splitType" | "splitValue";

/** A partial edit of one transaction, keyed by id. */
export type TransactionUpdate = Pick<Transaction, "id"> & Partial<Pick<Transaction, EditableTransactionField>>;
