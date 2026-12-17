import type { Account, AccountRow, BalanceTransaction, CsvFormat, DebtorBalance, Entity, InstitutionRow, Item, OwnerBalances, SplitRule, Transaction, TransactionRow, TransactionSplitRow } from "@app/types";

/**
 * Shared test factories. Construct full shared entity objects in tests, stories, and MSW mocks with
 * these (override only the fields a test cares about) — never re-list every field in an inline
 * literal, which silently drifts when the shared type changes. When you add a field to a shared
 * type, update its factory's defaults; a new shared entity gets a factory here in the same change.
 */
export function makeItem(overrides: Partial<Item> = {}): Item {
  return {
    id: "item-1",
    name: "Example item",
    slug: "example-item",
    description: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

export function makeTransaction(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: "transaction-1",
    name: "Example transaction",
    date: "2026-01-01",
    time: "12:00:00",
    total: -10,
    account: "account-1",
    payee: "entity-1",
    ...overrides,
  };
}

/** One person's share, with its name resolved (also usable wherever a plain `TransactionSplit` is). */
export function makeTransactionSplit(overrides: Partial<TransactionSplitRow> = {}): TransactionSplitRow {
  return {
    entity: "entity-3",
    type: "percent",
    value: 50,
    entityName: "Example splitter",
    ...overrides,
  };
}

export function makeTransactionRow(overrides: Partial<TransactionRow> = {}): TransactionRow {
  return {
    // A row's splits carry names, so the plain transaction's (unnamed) splits don't carry over.
    ...makeTransaction() as Omit<Transaction, "splits">,
    accountName: "Example account",
    owner: "entity-2",
    ownerName: "Example owner",
    payeeName: "Example payee",
    ...overrides,
  };
}

export function makeCsvFormat(overrides: Partial<CsvFormat> = {}): CsvFormat {
  return {
    id: "csv-format-1",
    name: "Example format",
    institution: "entity-1",
    account: "account-1",
    columnMap: [
      {
        columnIndex: 0,
        colType: "date",
        colLabel: "Date",
      },
    ],
    ...overrides,
  };
}

export function makeEntity(overrides: Partial<Entity> = {}): Entity {
  return {
    id: "entity-1",
    name: "Example entity",
    type: "commercial",
    ...overrides,
  };
}

export function makeAccount(overrides: Partial<Account> = {}): Account {
  return {
    id: "account-1",
    name: "Example account",
    institution: "entity-1",
    type: "checking",
    owner: "entity-2",
    ...overrides,
  };
}

export function makeAccountRow(overrides: Partial<AccountRow> = {}): AccountRow {
  return {
    ...makeAccount(),
    institutionName: "Example institution",
    ownerName: "Example owner",
    csvFormatNames: [],
    ...overrides,
  };
}

export function makeInstitutionRow(overrides: Partial<InstitutionRow> = {}): InstitutionRow {
  return {
    id: "entity-1",
    name: "Example institution",
    accountNames: [],
    csvFormatNames: [],
    ...overrides,
  };
}

export function makeSplitRule(overrides: Partial<SplitRule> = {}): SplitRule {
  return {
    id: "split-rule-1",
    name: "Example rule",
    conditions: {
      owners: [],
      payees: ["entity-1"],
      accounts: [],
      institutions: [],
    },
    splitter: "entity-2",
    splitType: "percent",
    splitValue: 50,
    ...overrides,
  };
}

export function makeBalanceTransaction(overrides: Partial<BalanceTransaction> = {}): BalanceTransaction {
  return {
    id: "transaction-1",
    name: "Example transaction",
    date: "2026-01-01",
    accountName: "Example account",
    owed: 5,
    ...overrides,
  };
}

export function makeDebtorBalance(overrides: Partial<DebtorBalance> = {}): DebtorBalance {
  return {
    entity: "entity-3",
    entityName: "Example splitter",
    totalOwed: 5,
    transactions: [makeBalanceTransaction()],
    ...overrides,
  };
}

export function makeOwnerBalances(overrides: Partial<OwnerBalances> = {}): OwnerBalances {
  return {
    owner: "entity-2",
    ownerName: "Example owner",
    debtors: [makeDebtorBalance()],
    ...overrides,
  };
}
