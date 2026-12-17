// @vitest-environment node
import { describe, expect, it } from "vitest";

import { computeBalances } from "./balances";

import { makeTransactionRow, makeTransactionSplit } from "@/test-utils/factories";

const alex = makeTransactionSplit({
  entity: "alex",
  entityName: "Alex",
});

describe("computeBalances", () => {
  it("owes the owner each splitter's share of an expense, percent or fixed", () => {
    const [owner] = computeBalances([
      makeTransactionRow({
        id: "t1",
        total: -84.5,
        splits: [{
          ...alex,
          type: "percent",
          value: 40,
        }],
      }),
      makeTransactionRow({
        id: "t2",
        total: -20,
        splits: [{
          ...alex,
          type: "fixed",
          value: 7.25,
        }],
      }),
    ]);
    expect(owner.ownerName).toBe("Example owner");
    expect(owner.debtors).toHaveLength(1);
    expect(owner.debtors[0].totalOwed).toBe(41.05);
    expect(owner.debtors[0].transactions.map(transaction => transaction.owed)).toEqual([33.8, 7.25]);
  });

  it("lowers the balance for a split refund", () => {
    const [owner] = computeBalances([
      makeTransactionRow({
        id: "charge",
        total: -30,
        splits: [{
          ...alex,
          value: 50,
        }],
      }),
      makeTransactionRow({
        id: "refund",
        total: 10,
        splits: [{
          ...alex,
          value: 50,
        }],
      }),
    ]);
    expect(owner.debtors[0].totalOwed).toBe(10);
  });

  it("leaves out the owner's own share and unsplit transactions", () => {
    const balances = computeBalances([
      makeTransactionRow({
        total: -30,
        splits: [
          makeTransactionSplit({
            entity: "entity-2",
            type: "fixed",
            value: 10,
          }),
          {
            ...alex,
            type: "fixed",
            value: 10,
          },
          makeTransactionSplit({
            entity: "jordan",
            entityName: "Jordan",
            type: "fixed",
            value: 10,
          }),
        ],
      }),
      makeTransactionRow({
        id: "unsplit",
      }),
    ]);
    expect(balances).toHaveLength(1);
    expect(balances[0].debtors.map(debtor => [debtor.entityName, debtor.totalOwed])).toEqual([["Alex", 10], ["Jordan", 10]]);
  });

  it("sums to the cent without floating-point drift", () => {
    const tenCents = makeTransactionRow({
      total: -0.3,
      splits: [{
        ...alex,
        type: "fixed",
        value: 0.1,
      }],
    });
    const [owner] = computeBalances([tenCents, tenCents, tenCents]);
    expect(owner.debtors[0].totalOwed).toBe(0.3);
  });

  it("groups by owner and lists each splitter's transactions newest first", () => {
    const balances = computeBalances([
      makeTransactionRow({
        id: "old",
        date: "2026-01-01",
        splits: [alex],
      }),
      makeTransactionRow({
        id: "new",
        date: "2026-02-01",
        splits: [alex],
      }),
      makeTransactionRow({
        id: "other-owner",
        owner: "blair",
        ownerName: "Blair",
        splits: [alex],
      }),
    ]);
    expect(balances.map(owner => owner.ownerName)).toEqual(["Blair", "Example owner"]);
    expect(balances[1].debtors[0].transactions.map(transaction => transaction.id)).toEqual(["new", "old"]);
  });

  it("returns nothing when no transaction is split", () => {
    expect(computeBalances([makeTransactionRow()])).toEqual([]);
  });
});
