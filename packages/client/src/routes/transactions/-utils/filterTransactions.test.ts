// @vitest-environment node
import { describe, expect, it } from "vitest";

import { NO_TRANSACTION_FILTERS, filterTransactions } from "./filterTransactions";

import { makeTransactionRow } from "@/test-utils/factories";

const rows = [
  makeTransactionRow({
    id: "t1",
    payee: "cafe",
    account: "checking",
  }),
  makeTransactionRow({
    id: "t2",
    payee: "cafe",
    account: "credit",
  }),
  makeTransactionRow({
    id: "t3",
    payee: "grocer",
    account: "credit",
  }),
];

const ids = (filtered: typeof rows) => filtered.map(row => row.id);

describe("filterTransactions", () => {
  it("keeps every row when nothing is selected", () => {
    expect(ids(filterTransactions(rows, NO_TRANSACTION_FILTERS))).toEqual(["t1", "t2", "t3"]);
  });

  it("keeps rows matching any selected payee", () => {
    expect(ids(filterTransactions(rows, {
      payees: ["cafe", "grocer"],
      accounts: [],
    }))).toEqual(["t1", "t2", "t3"]);
  });

  it("requires both the payee and the account filter to match", () => {
    expect(ids(filterTransactions(rows, {
      payees: ["cafe"],
      accounts: ["credit"],
    }))).toEqual(["t2"]);
  });
});
