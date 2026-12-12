/** Accounts — a card or bank account, held at an institution Entity and owned by an Entity. */

export const AccountType = {
  Checking: "checking",
  Savings: "savings",
  Credit: "credit",
  Debit: "debit",
} as const;
export type AccountType = typeof AccountType[keyof typeof AccountType];

/** An account as returned by the API, with related names and totals joined server-side. */
export interface Account {
  id: string;
  name: string;
  type: AccountType;
  institutionId: string;
  institutionName: string;
  ownerId: string;
  ownerName: string;
  /** When true, the bank's export shows charges as positive, so imported amounts get negated. */
  invertAmounts: boolean;
  /** Sum of the account's transaction totals (negative = money out). */
  balance: number;
  transactionCount: number;
  createdAt: string;
  updatedAt: string;
}

/** `POST /api/accounts` body. */
export interface CreateAccountInput {
  name: string;
  type: AccountType;
  institutionId: string;
  ownerId: string;
  invertAmounts?: boolean;
}

/** `PATCH /api/accounts/:id` body. */
export type UpdateAccountInput = Partial<CreateAccountInput>;
