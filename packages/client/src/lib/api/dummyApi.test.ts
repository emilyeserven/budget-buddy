// @vitest-environment node
import { describe, expect, it } from "vitest";

import { accountsApi } from "./accounts";
import { transactionsApi } from "./transactions";

import { ACCT, ENT } from "@/lib/dummy/seedEntities";

describe("seed data", () => {
  it("lands payroll only on Fridays", async () => {
    const payroll = (await transactionsApi.list()).filter(t => t.payeeId === ENT.brightline);
    expect(payroll.length).toBeGreaterThan(4);
    for (const t of payroll) expect(new Date(`${t.date}T00:00:00Z`).getUTCDay()).toBe(5);
  });

  it("mirrors each card payment on checking and the card", async () => {
    const transactions = await transactionsApi.list();
    const out = transactions.filter(t => t.accountId === ACCT.checking && t.payeeId === ENT.northstar && t.name === "Card payment");
    const into = transactions.filter(t => t.accountId === ACCT.card && t.name === "Payment — thank you");
    expect(out.map(t => [t.date, -t.total])).toEqual(into.map(t => [t.date, t.total]));
  });
});

describe("dummy API reads", () => {
  it("resolves every seeded reference", async () => {
    const accounts = await accountsApi.list();
    const transactions = await transactionsApi.list();
    expect(accounts.every(a => a.institutionName && a.ownerName)).toBe(true);
    expect(transactions.every(t => t.accountName && t.payeeName)).toBe(true);
    expect(transactions.filter(t => t.splitterId).every(t => t.splitterName)).toBe(true);
  });

  it("joins names into transactions and sorts newest first", async () => {
    const [first, second] = await transactionsApi.list();
    expect(first.date >= second.date).toBe(true);
    expect(first.accountName).toBeTruthy();
    expect(first.payeeName).toBeTruthy();
  });

  it("computes an account's balance and count from its transactions", async () => {
    const transactions = (await transactionsApi.list()).filter(t => t.accountId === ACCT.savings);
    const savings = (await accountsApi.list()).find(a => a.id === ACCT.savings);
    const sum = transactions.reduce((total, t) => total + t.total, 0);
    expect(savings?.transactionCount).toBe(transactions.length);
    expect(savings?.balance).toBeCloseTo(sum, 2);
  });
});
