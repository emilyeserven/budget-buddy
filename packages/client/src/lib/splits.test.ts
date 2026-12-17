// @vitest-environment node
import { describe, expect, it } from "vitest";

import { groupSplitterOptions, modeForPercent, percentForMode } from "./splits";

import { makeEntity } from "@/test-utils/factories";

describe("percentForMode", () => {
  it("uses the preset for Half and Full, and the custom percentage otherwise", () => {
    expect(percentForMode("half", 35)).toBe(50);
    expect(percentForMode("full", undefined)).toBe(100);
    expect(percentForMode("custom", 35)).toBe(35);
    expect(percentForMode("custom", undefined)).toBeUndefined();
  });
});

describe("modeForPercent", () => {
  it("reads 50 and 100 as Half and Full, anything else as Custom", () => {
    expect(modeForPercent(50)).toBe("half");
    expect(modeForPercent(100)).toBe("full");
    expect(modeForPercent(35)).toBe("custom");
  });
});

describe("groupSplitterOptions", () => {
  it("groups Household, then Friends, then everyone else, leaving out the owner", () => {
    const entities = [
      makeEntity({
        id: "cafe",
        name: "Corner Cafe",
        type: "commercial",
      }),
      makeEntity({
        id: "bank",
        name: "Big Bank",
        type: "institution",
      }),
      makeEntity({
        id: "zoe",
        name: "Zoe",
        type: "friend",
      }),
      makeEntity({
        id: "alex",
        name: "Alex",
        type: "friend",
      }),
      makeEntity({
        id: "sam",
        name: "Sam",
        type: "household",
      }),
      makeEntity({
        id: "jo",
        name: "Jo",
        type: "household",
      }),
    ];
    expect(groupSplitterOptions(entities, "sam").map(group => [
      group.heading,
      group.options.map(option => option.label),
    ])).toEqual([
      ["Household", ["Jo"]],
      ["Friends", ["Alex", "Zoe"]],
      ["Others", ["Big Bank", "Corner Cafe"]],
    ]);
  });

  it("keeps the owner when they're already a saved splitter", () => {
    const owner = makeEntity({
      id: "alex",
      name: "Alex",
      type: "household",
    });
    expect(groupSplitterOptions([owner], "alex")).toEqual([]);
    expect(groupSplitterOptions([owner], "alex", ["alex"])[0].options).toEqual([{
      value: "alex",
      label: "Alex",
    }]);
  });

  it("keeps everyone when no owner is given", () => {
    const owner = makeEntity({
      id: "alex",
      name: "Alex",
      type: "household",
    });
    expect(groupSplitterOptions([owner])[0].options).toEqual([{
      value: "alex",
      label: "Alex",
    }]);
  });
});
