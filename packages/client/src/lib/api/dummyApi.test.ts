// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";

import { EntityType } from "@app/types";

import { accountsApi } from "./accounts";
import { entitiesApi } from "./entities";
import { transactionsApi } from "./transactions";

import { ApiError } from "@/lib/apiError";
import { resetDummyDb } from "@/lib/dummy/db";
import { ACCT, ENT } from "@/lib/dummy/seedEntities";

beforeEach(resetDummyDb);

async function codeOf(promise: Promise<unknown>): Promise<string | undefined> {
  const err = await promise.catch((e: unknown) => e);
  return err instanceof ApiError ? err.code : undefined;
}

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

describe("dummy API writes", () => {
  it("rejects a duplicate entity name, case-insensitively", async () => {
    expect(await codeOf(entitiesApi.create({
      name: "corner grocer",
      type: EntityType.Commercial,
    }))).toBe("duplicateName");
  });

  it("refuses to delete an entity still used by transactions", async () => {
    expect(await codeOf(entitiesApi.remove(ENT.dailyGrind))).toBe("conflict");
  });

  it("shows a renamed payee on its transactions", async () => {
    await entitiesApi.update(ENT.dailyGrind, {
      name: "Grind House",
    });
    const coffee = (await transactionsApi.list()).filter(t => t.payeeId === ENT.dailyGrind);
    expect(coffee.length).toBeGreaterThan(0);
    expect(coffee.every(t => t.payeeName === "Grind House")).toBe(true);
  });

  it("adds a created transaction to its account's balance", async () => {
    const before = (await accountsApi.list()).find(a => a.id === ACCT.joint);
    await transactionsApi.create({
      name: "Hardware store",
      date: "2026-11-14",
      total: -40,
      accountId: ACCT.joint,
      payeeId: ENT.cornerGrocer,
    });
    const after = (await accountsApi.list()).find(a => a.id === ACCT.joint);
    expect(after?.transactionCount).toBe((before?.transactionCount ?? 0) + 1);
    expect(after?.balance).toBeCloseTo((before?.balance ?? 0) - 40, 2);
  });

  it("returns notFound for an unknown id", async () => {
    expect(await codeOf(transactionsApi.remove("txn-missing"))).toBe("notFound");
  });
});
