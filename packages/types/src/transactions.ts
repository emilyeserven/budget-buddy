/** Transactions — one charge or deposit on an Account, paid to or from a payee Entity. */

/** How a shared transaction is divided with its splitter: a fixed amount or a percentage. */
export const SplitType = {
  Fixed: "fixed",
  Percent: "percent",
} as const;
export type SplitType = typeof SplitType[keyof typeof SplitType];

/** A transaction as returned by the API, with related names joined server-side. */
export interface Transaction {
  id: string;
  /** Clean display name, e.g. "Corner Grocer". */
  name: string;
  /** `YYYY-MM-DD`. */
  date: string;
  /** `HH:MM:SS`, or null when the bank export has no time. */
  time: string | null;
  /** Signed amount: negative = money out, positive = money in. */
  total: number;
  /** The raw bank description, e.g. "DEBIT CARD PURCHASE CORNER GROCER #0142". */
  description: string | null;
  accountId: string;
  accountName: string;
  payeeId: string;
  payeeName: string;
  /** Who the transaction is shared with, if anyone. */
  splitterId: string | null;
  splitterName: string | null;
  splitType: SplitType | null;
  splitValue: number | null;
  createdAt: string;
  updatedAt: string;
}

/** `POST /api/transactions` body. */
export interface CreateTransactionInput {
  name: string;
  date: string;
  time?: string | null;
  total: number;
  description?: string | null;
  accountId: string;
  payeeId: string;
  splitterId?: string | null;
  splitType?: SplitType | null;
  splitValue?: number | null;
}

/** `PATCH /api/transactions/:id` body. */
export type UpdateTransactionInput = Partial<CreateTransactionInput>;
