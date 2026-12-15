import type { Transaction } from "@app/types";

import { MOCK_IDS } from "./ids";

/**
 * Mock transactions across both mock accounts, some split with another entity.
 * Static dummy data for the mocked CSV-import flow (issue #1), served by `lib/api/transactions.ts`.
 * Nothing is read from an uploaded file or persisted; all names and amounts are invented.
 */
export const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: "00000000-0000-4000-8000-000000001001",
    name: "Paycheck",
    date: "2026-11-12",
    time: "04:15:00",
    total: 2100,
    account: MOCK_IDS.checking,
    description: "Direct deposit",
    payee: MOCK_IDS.employer,
  },
  {
    id: "00000000-0000-4000-8000-000000001002",
    name: "Electric bill",
    date: "2026-11-10",
    time: "09:30:12",
    total: -84.5,
    account: MOCK_IDS.checking,
    splitter: MOCK_IDS.alex,
    splitType: "percent",
    splitValue: 40,
    payee: MOCK_IDS.power,
    url: "https://example.com/billing/statements/2026-11",
  },
  {
    id: "00000000-0000-4000-8000-000000001003",
    name: "Weekly groceries",
    date: "2026-11-09",
    time: "17:42:05",
    total: -126.38,
    account: MOCK_IDS.credit,
    splitter: MOCK_IDS.alex,
    splitType: "percent",
    splitValue: 50,
    payee: MOCK_IDS.grocer,
  },
  {
    id: "00000000-0000-4000-8000-000000001004",
    name: "Latte",
    date: "2026-11-08",
    time: "08:05:44",
    total: -5.25,
    account: MOCK_IDS.credit,
    payee: MOCK_IDS.cafe,
  },
  {
    id: "00000000-0000-4000-8000-000000001005",
    name: "Streaming subscription",
    date: "2026-11-05",
    time: "00:00:00",
    total: -15.99,
    account: MOCK_IDS.credit,
    description: "Monthly plan",
    splitter: MOCK_IDS.alex,
    splitType: "fixed",
    splitValue: 5,
    payee: MOCK_IDS.stream,
  },
  {
    id: "00000000-0000-4000-8000-000000001006",
    name: "Groceries top-up",
    date: "2026-11-03",
    time: "12:18:30",
    total: -32.1,
    account: MOCK_IDS.checking,
    splitter: MOCK_IDS.alex,
    splitType: "percent",
    splitValue: 50,
    payee: MOCK_IDS.grocer,
  },
  {
    id: "00000000-0000-4000-8000-000000001007",
    name: "Bagel and coffee",
    date: "2026-11-01",
    time: "07:50:09",
    total: -9.75,
    account: MOCK_IDS.checking,
    payee: MOCK_IDS.cafe,
  },
];
