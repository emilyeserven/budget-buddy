// @vitest-environment node
import { describe, expect, it } from "vitest";

import { formatSplitValue } from "./formatEntity";

describe("formatSplitValue", () => {
  it("formats a percent split", () => {
    expect(formatSplitValue({
      specialSplitType: "percent",
      specialSplitValue: 40,
    })).toBe("40%");
  });

  it("formats a fixed split as currency", () => {
    expect(formatSplitValue({
      specialSplitType: "fixed",
      specialSplitValue: 5,
    })).toBe("$5.00");
  });

  it("is empty without a split type", () => {
    expect(formatSplitValue({
      specialSplitValue: 5,
    })).toBe("");
  });
});
