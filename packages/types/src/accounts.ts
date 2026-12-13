/** Accounts — a card or bank account managed by one institution and owned by one entity. */

export const ACCOUNT_TYPES = ["debit", "credit", "checking", "savings"] as const;
export type AccountType = typeof ACCOUNT_TYPES[number];

export interface Account {
  id: string;
  name: string;
  /** Entity id of the managing institution. */
  institution: string;
  type: AccountType;
  /**
   * The account's seed CSV format id. An account can export several formats: the full set is every
   * `CsvFormat` whose `account` is this account's id.
   */
  csvFormat?: string;
  /** Entity id of the primary owner. */
  owner: string;
}

/** A partial edit of one account, keyed by id. */
export type AccountUpdate = Pick<Account, "id"> & Partial<Omit<Account, "id">>;

/** An account with its foreign keys resolved to display names, ready to render in a table. */
export interface AccountRow extends Account {
  institutionName: string;
  ownerName: string;
  /** Names of every CSV format this account exports, in format order. */
  csvFormatNames: string[];
}
