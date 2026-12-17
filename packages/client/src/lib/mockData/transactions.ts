import type { Transaction } from "@app/types";

import { MOCK_IDS } from "./ids";

/**
 * Mock transactions across both mock accounts, some split with one or more other entities.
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
    splits: [
      {
        entity: MOCK_IDS.alex,
        type: "percent",
        value: 40,
      },
    ],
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
    splits: [
      {
        entity: MOCK_IDS.alex,
        type: "percent",
        value: 50,
      },
    ],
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
    splits: [
      {
        entity: MOCK_IDS.alex,
        type: "fixed",
        value: 5,
      },
    ],
    payee: MOCK_IDS.stream,
  },
  {
    id: "00000000-0000-4000-8000-000000001006",
    name: "Groceries top-up",
    date: "2026-11-03",
    time: "12:18:30",
    total: -32.1,
    account: MOCK_IDS.checking,
    splits: [
      {
        entity: MOCK_IDS.alex,
        type: "percent",
        value: 50,
      },
    ],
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
  {
    id: "00000000-0000-4000-8000-000000001008",
    name: "Pizza night",
    date: "2026-10-30",
    time: "19:12:40",
    total: -45,
    account: MOCK_IDS.checking,
    splits: [
      {
        entity: MOCK_IDS.me,
        type: "fixed",
        value: 15,
      },
      {
        entity: MOCK_IDS.alex,
        type: "fixed",
        value: 15,
      },
      {
        entity: MOCK_IDS.jordan,
        type: "fixed",
        value: 15,
      },
    ],
    payee: MOCK_IDS.cafe,
  },
  {
    id: "00000000-0000-4000-8000-000000001009",
    name: "Party supplies",
    date: "2026-10-25",
    time: "10:00:00",
    total: -300,
    account: MOCK_IDS.checking,
    description: "Shared with Alex and Jordan",
    splits: [
      {
        entity: MOCK_IDS.me,
        type: "percent",
        value: 50,
      },
      {
        entity: MOCK_IDS.alex,
        type: "percent",
        value: 25,
      },
      {
        entity: MOCK_IDS.jordan,
        type: "fixed",
        value: 75,
      },
    ],
    payee: MOCK_IDS.grocer,
  },
];
