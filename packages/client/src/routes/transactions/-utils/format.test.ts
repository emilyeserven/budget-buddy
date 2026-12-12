// @vitest-environment node
import { describe, expect, it } from "vitest";

import { formatSplit } from "./format";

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
