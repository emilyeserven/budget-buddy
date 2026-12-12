import type { Account, CsvPreview, Entity, Transaction } from "@app/types";

/**
 * Static dummy data for the mocked CSV-import flow (issue #1). Nothing here is read from an uploaded
 * file or persisted — `lib/api/transactions.ts` serves it through TanStack Query until real
 * middleware endpoints exist. All names and amounts are invented.
 */

const ID = {
  me: "00000000-0000-4000-8000-000000000001",
  alex: "00000000-0000-4000-8000-000000000002",
  bank: "00000000-0000-4000-8000-000000000010",
  card: "00000000-0000-4000-8000-000000000011",
  grocer: "00000000-0000-4000-8000-000000000020",
  power: "00000000-0000-4000-8000-000000000021",
  cafe: "00000000-0000-4000-8000-000000000022",
  stream: "00000000-0000-4000-8000-000000000023",
  employer: "00000000-0000-4000-8000-000000000024",
  checking: "00000000-0000-4000-8000-000000000100",
  credit: "00000000-0000-4000-8000-000000000101",
  bankFormat: "00000000-0000-4000-8000-000000000200",
  cardFormat: "00000000-0000-4000-8000-000000000201",
} as const;

export const MOCK_ENTITIES: Entity[] = [
  {
    id: ID.me,
    name: "Me",
    type: "household",
  },
  {
    id: ID.alex,
    name: "Alex",
    type: "household",
  },
  {
    id: ID.bank,
    name: "Maple Bank",
    type: "commercial",
    csvFormat: [ID.bankFormat],
  },
  {
    id: ID.card,
    name: "Harbor Card Co.",
    type: "commercial",
  },
  {
    id: ID.grocer,
    name: "Green Basket Grocers",
    type: "commercial",
    defaultSplitter: ID.alex,
    defaultSplit: "half",
  },
  {
    id: ID.power,
    name: "Riverside Power",
    type: "commercial",
    defaultSplitter: ID.alex,
    defaultSplit: "special",
    specialSplitType: "percent",
    specialSplitValue: 40,
  },
  {
    id: ID.cafe,
    name: "Corner Cafe",
    type: "commercial",
    defaultSplit: "none",
  },
  {
    id: ID.stream,
    name: "StreamBox",
    type: "commercial",
    defaultSplitter: ID.alex,
    defaultSplit: "special",
    specialSplitType: "fixed",
    specialSplitValue: 5,
  },
  {
    id: ID.employer,
    name: "Acme Widgets Inc.",
    type: "commercial",
  },
];

export const MOCK_ACCOUNTS: Account[] = [
  {
    id: ID.checking,
    name: "Everyday Checking",
    institution: ID.bank,
    type: "checking",
    csvFormat: ID.bankFormat,
    owner: ID.me,
  },
  {
    id: ID.credit,
    name: "Rewards Card",
    institution: ID.card,
    type: "credit",
    csvFormat: ID.cardFormat,
    owner: ID.me,
  },
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: "00000000-0000-4000-8000-000000001001",
    name: "Paycheck",
    date: "2026-11-12",
    time: "04:15:00",
    total: 2100,
    account: ID.checking,
    description: "Direct deposit",
    payee: ID.employer,
  },
  {
    id: "00000000-0000-4000-8000-000000001002",
    name: "Electric bill",
    date: "2026-11-10",
    time: "09:30:12",
    total: -84.5,
    account: ID.checking,
    splitter: ID.alex,
    splitType: "percent",
    splitValue: 40,
    payee: ID.power,
  },
  {
    id: "00000000-0000-4000-8000-000000001003",
    name: "Weekly groceries",
    date: "2026-11-09",
    time: "17:42:05",
    total: -126.38,
    account: ID.credit,
    splitter: ID.alex,
    splitType: "percent",
    splitValue: 50,
    payee: ID.grocer,
  },
  {
    id: "00000000-0000-4000-8000-000000001004",
    name: "Latte",
    date: "2026-11-08",
    time: "08:05:44",
    total: -5.25,
    account: ID.credit,
    payee: ID.cafe,
  },
  {
    id: "00000000-0000-4000-8000-000000001005",
    name: "Streaming subscription",
    date: "2026-11-05",
    time: "00:00:00",
    total: -15.99,
    account: ID.credit,
    description: "Monthly plan",
    splitter: ID.alex,
    splitType: "fixed",
    splitValue: 5,
    payee: ID.stream,
  },
  {
    id: "00000000-0000-4000-8000-000000001006",
    name: "Groceries top-up",
    date: "2026-11-03",
    time: "12:18:30",
    total: -32.1,
    account: ID.checking,
    splitter: ID.alex,
    splitType: "percent",
    splitValue: 50,
    payee: ID.grocer,
  },
  {
    id: "00000000-0000-4000-8000-000000001007",
    name: "Bagel and coffee",
    date: "2026-11-01",
    time: "07:50:09",
    total: -9.75,
    account: ID.checking,
    payee: ID.cafe,
  },
];

/** The preview every uploaded CSV shows for now, regardless of its contents. */
export const MOCK_CSV_PREVIEW: CsvPreview = {
  columns: ["Date", "Time", "Amount", "Type", "Description"],
  rows: [
    ["2026-11-12", "04:15:00", "2100.00", "Deposit", "ACME WIDGETS PAYROLL"],
    ["2026-11-10", "09:30:12", "-84.50", "Withdrawal", "RIVERSIDE POWER WEB PAY"],
    ["2026-11-07", "18:22:41", "-42.17", "Withdrawal", "GREEN BASKET GROCERS #12"],
    ["2026-11-03", "12:18:30", "-32.10", "Withdrawal", "GREEN BASKET GROCERS #12"],
    ["2026-11-01", "07:50:09", "-9.75", "Withdrawal", "CORNER CAFE"],
  ],
};
