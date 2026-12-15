// @vitest-environment node
import { describe, expect, it } from "vitest";

import { formatSplit, urlDomain } from "./format";

import { makeTransactionRow } from "@/test-utils/factories";

describe("formatSplit", () => {
  it("formats a percent split", () => {
    expect(formatSplit(makeTransactionRow({
      splitType: "percent",
      splitValue: 40,
      splitterName: "Alex",
    }))).toBe("40% w/ Alex");
  });

  it("formats a fixed split as currency", () => {
    expect(formatSplit(makeTransactionRow({
      splitType: "fixed",
      splitValue: 5,
      splitterName: "Alex",
    }))).toBe("$5.00 w/ Alex");
  });

  it("is empty when the transaction is not split", () => {
    expect(formatSplit(makeTransactionRow())).toBe("");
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
