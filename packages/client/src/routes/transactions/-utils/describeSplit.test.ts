// @vitest-environment node
import { describe, expect, it } from "vitest";

import { SplitType } from "@app/types";

import { describeSplit } from "./describeSplit";

describe("describeSplit", () => {
  it("describes a percentage split", () => {
    expect(describeSplit({
      splitterName: "Sam",
      splitType: SplitType.Percent,
      splitValue: 50,
    })).toBe("50% with Sam");
  });

  it("describes a fixed split as money", () => {
    expect(describeSplit({
      splitterName: "Jordan",
      splitType: SplitType.Fixed,
      splitValue: 12,
    })).toBe("$12.00 with Jordan");
  });

  it("is empty when the transaction isn't split", () => {
    expect(describeSplit({
      splitterName: null,
      splitType: null,
      splitValue: null,
    })).toBe("");
  });
});
