// @vitest-environment node
import { describe, expect, it } from "vitest";

import type { TransactionSplitRow } from "@app/types";

import { formatSplit, splitBreakdown, urlDomain } from "./format";

import { makeTransactionRow, makeTransactionSplit } from "@/test-utils/factories";

const alex = makeTransactionSplit({
  entity: "alex",
  entityName: "Alex",
});

const jo = makeTransactionSplit({
  entity: "jo",
  entityName: "Jo",
});

const owner = makeTransactionSplit({
  entity: "owner",
  entityName: "Me",
});

const row = (splits: TransactionSplitRow[], total = -30) => makeTransactionRow({
  owner: "owner",
  ownerName: "Me",
  total,
  splits,
});

describe("formatSplit", () => {
  it("formats a one-person percent split", () => {
    expect(formatSplit(row([{
      ...alex,
      value: 40,
    }]))).toBe("40% w/ Alex");
  });

  it("formats a one-person fixed split as currency", () => {
    expect(formatSplit(row([{
      ...alex,
      type: "fixed",
      value: 5,
    }]))).toBe("$5.00 w/ Alex");
  });

  it("names everyone sharing an even or custom split", () => {
    const even = [owner, alex, jo].map(share => ({
      ...share,
      type: "fixed" as const,
      value: 10,
    }));
    expect(formatSplit(row(even))).toBe("Even w/ Alex, Jo");
    expect(formatSplit(row([owner, alex, {
      ...jo,
      value: 0,
    }]))).toBe("Custom w/ Alex, Jo");
  });

  it("is empty when the transaction is not split", () => {
    expect(formatSplit(makeTransactionRow())).toBe("");
  });
});

describe("splitBreakdown", () => {
  it("lists each person's amount for a split between several people", () => {
    expect(splitBreakdown(row([owner, alex, {
      ...jo,
      type: "fixed",
      value: 0,
    }]))).toEqual([
      {
        name: "Me",
        amount: 15,
      },
      {
        name: "Alex",
        amount: 15,
      },
      {
        name: "Jo",
        amount: 0,
      },
    ]);
  });

  it("gives an unlisted owner the remainder", () => {
    expect(splitBreakdown(row([{
      ...alex,
      value: 20,
    }, {
      ...jo,
      value: 30,
    }]))[0]).toEqual({
      name: "Me",
      amount: 15,
    });
  });

  it("is empty for a one-person split", () => {
    expect(splitBreakdown(row([alex]))).toEqual([]);
  });
});

describe("urlDomain", () => {
  it("returns the host without a leading www.", () => {
    expect(urlDomain("https://www.example.com/orders/1?x=1")).toBe("example.com");
    expect(urlDomain("http://shop.example.co.uk:8080/a")).toBe("shop.example.co.uk");
  });

  it("falls back to the raw text when it isn't a URL", () => {
    expect(urlDomain("not a url")).toBe("not a url");
  });
});
