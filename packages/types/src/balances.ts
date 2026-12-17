/**
 * Balances — who owes whom, derived from split transactions (issue #41). The account owner is owed
 * each other splitter's share: an expense's share adds to what they owe, a split refund's lowers it.
 */

/** One split transaction's contribution to what a person owes. */
export interface BalanceTransaction {
  /** Transaction id. */
  id: string;
  name: string;
  /** Calendar date, `YYYY-MM-DD`. */
  date: string;
  accountName: string;
  /** What this transaction adds to the balance; negative when it lowers it (a split refund). */
  owed: number;
}

/** Everything one person owes one account owner. */
export interface DebtorBalance {
  /** Entity id of the person who owes. */
  entity: string;
  entityName: string;
  totalOwed: number;
  /** Newest first. */
  transactions: BalanceTransaction[];
}

/** Everyone who owes one account owner, sorted by name. */
export interface OwnerBalances {
  /** Entity id of the account owner who is owed. */
  owner: string;
  ownerName: string;
  debtors: DebtorBalance[];
}
