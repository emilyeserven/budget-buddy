// @vitest-environment node
import { describe, expect, it } from "vitest";

import { convertShare, evenShares, isEvenSplit, sharesAddUp, sharesTotal, syncShares } from "./splitShares";

describe("evenShares", () => {
  it("splits the total without its sign, leftover cents going to the first people", () => {
    expect(evenShares(-10, ["a", "b", "c"]).map(share => share.value)).toEqual([3.34, 3.33, 3.33]);
    expect(evenShares(45, ["a", "b", "c"]).map(share => share.value)).toEqual([15, 15, 15]);
  });
});

describe("isEvenSplit", () => {
  it("recognizes an even split in any order", () => {
    const shares = evenShares(-10, ["a", "b", "c"]);
    expect(isEvenSplit(shares, -10)).toBe(true);
    expect(isEvenSplit([...shares].reverse(), -10)).toBe(true);
  });

  it("rejects uneven or percentage splits", () => {
    expect(isEvenSplit([{
      entity: "a",
      type: "fixed",
      value: 6,
    }, {
      entity: "b",
      type: "fixed",
      value: 4,
    }], -10)).toBe(false);
    expect(isEvenSplit([{
      entity: "a",
      type: "percent",
      value: 50,
    }, {
      entity: "b",
      type: "percent",
      value: 50,
    }], -10)).toBe(false);
  });
});

describe("sharesAddUp", () => {
  const shares = [
    {
      entity: "a",
      type: "percent" as const,
      value: 50,
    },
    {
      entity: "b",
      type: "fixed" as const,
      value: 30,
    },
  ];

  it("sums percentages and fixed amounts against the total", () => {
    expect(sharesTotal(shares, -80)).toBe(70);
    expect(sharesAddUp(shares, -80)).toBe(false);
    expect(sharesAddUp(shares, -60)).toBe(true);
  });

  it("counts a blank share as nothing", () => {
    expect(sharesAddUp([shares[1], {
      entity: "c",
      type: "fixed",
    }], 30)).toBe(true);
  });
});

describe("convertShare", () => {
  it("keeps the amount when switching between a percentage and a fixed amount", () => {
    const percent = {
      entity: "a",
      type: "percent" as const,
      value: 25,
    };
    expect(convertShare(percent, "fixed", -84.5)).toEqual({
      entity: "a",
      type: "fixed",
      value: 21.13,
    });
    expect(convertShare({
      entity: "a",
      type: "fixed",
      value: 20,
    }, "percent", -80)).toEqual(percent);
  });

  it("only changes the type of a blank share or a zero total", () => {
    expect(convertShare({
      entity: "a",
      type: "fixed",
    }, "percent", -80)).toEqual({
      entity: "a",
      type: "percent",
    });
    expect(convertShare({
      entity: "a",
      type: "fixed",
      value: 5,
    }, "percent", 0).value).toBeUndefined();
  });
});

describe("syncShares", () => {
  it("keeps existing shares, adds blank ones and drops people no longer listed", () => {
    const kept = {
      entity: "a",
      type: "percent" as const,
      value: 40,
    };
    expect(syncShares([kept, {
      entity: "gone",
      type: "fixed",
      value: 1,
    }], ["a", "b"])).toEqual([kept, {
      entity: "b",
      type: "fixed",
    }]);
  });
});
