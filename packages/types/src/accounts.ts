/** Accounts — a card or bank account managed by one institution and owned by one entity. */

export const ACCOUNT_TYPES = ["debit", "credit", "checking", "savings"] as const;
export type AccountType = typeof ACCOUNT_TYPES[number];

export interface Account {
  id: string;
  name: string;
  /** Entity id of the managing institution. */
  institution: string;
  type: AccountType;
  /** CSV format id this account exports. */
  csvFormat?: string;
  /** Entity id of the primary owner. */
  owner: string;
}
