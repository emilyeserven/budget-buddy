// @vitest-environment node
import type { SplitRuleFormValues } from "./splitRuleForm";

import { describe, expect, it } from "vitest";

import { EMPTY_RULE_FORM, conditionOptions, describeConditions, formatShare, singlePick, splitRuleFormSchema, toSplitRuleCreate } from "./splitRuleForm";

import { NONE_VALUE } from "@/lib/selectOptions";
import { makeAccount, makeAccountRow, makeEntity } from "@/test-utils/factories";

const valid: SplitRuleFormValues = {
  ...EMPTY_RULE_FORM,
  name: "  Groceries  ",
  conditions: {
    ...EMPTY_RULE_FORM.conditions,
    payees: ["grocer", "cafe"],
  },
  splitter: "alex",
};

const issuePaths = (values: SplitRuleFormValues) =>
  splitRuleFormSchema.safeParse(values).error?.issues.map(issue => issue.path.join(".")) ?? [];

describe("splitRuleFormSchema", () => {
  it("accepts a named rule with one condition and a splitter", () => {
    expect(issuePaths(valid)).toEqual([]);
  });

  it("flags an empty form's name, conditions and splitter", () => {
    expect(issuePaths(EMPTY_RULE_FORM)).toEqual(["name", "conditions", "splitter"]);
  });

  it("requires a custom percentage above 0 and up to 100", () => {
    const custom = (splitPercent: number | undefined) => ({
      ...valid,
      splitMode: "custom" as const,
      splitPercent,
    });
    expect(issuePaths(custom(undefined))).toEqual(["splitPercent"]);
    expect(issuePaths(custom(0))).toEqual(["splitPercent"]);
    expect(issuePaths(custom(101))).toEqual(["splitPercent"]);
    expect(issuePaths(custom(35))).toEqual([]);
  });

  it("ignores a leftover custom percentage once Half or Full is picked", () => {
    expect(issuePaths({
      ...valid,
      splitMode: "full",
      splitPercent: 500,
    })).toEqual([]);
  });
});

describe("toSplitRuleCreate", () => {
  it("trims the name and saves the share as a percentage", () => {
    expect(toSplitRuleCreate(valid)).toEqual({
      name: "Groceries",
      conditions: valid.conditions,
      splitter: "alex",
      splitType: "percent",
      splitValue: 50,
    });
    expect(toSplitRuleCreate({
      ...valid,
      splitMode: "custom",
      splitPercent: 35,
    }).splitValue).toBe(35);
  });
});

describe("formatShare", () => {
  it("names the presets and shows other percentages", () => {
    expect(formatShare({
      splitType: "percent",
      splitValue: 50,
    })).toBe("Half");
    expect(formatShare({
      splitType: "percent",
      splitValue: 100,
    })).toBe("Full");
    expect(formatShare({
      splitType: "percent",
      splitValue: 35,
    })).toBe("35%");
  });
});

describe("describeConditions", () => {
  it("lists each non-empty condition with resolved names, in display order", () => {
    const entities = [
      makeEntity({
        id: "grocer",
        name: "Green Basket",
      }),
      makeEntity({
        id: "me",
        name: "Me",
      }),
    ];
    const accounts = [makeAccount({
      id: "checking",
      name: "Everyday Checking",
    })];
    expect(describeConditions({
      owners: ["me"],
      payees: ["grocer", "gone"],
      accounts: ["checking"],
      institutions: [],
    }, entities, accounts)).toEqual([
      "Account owner: Me",
      "Payee: Green Basket, Unknown",
      "Account: Everyday Checking",
    ]);
  });
});

describe("conditionOptions", () => {
  it("offers account owners, non-institution payees, accounts and institutions", () => {
    const entities = [
      makeEntity({
        id: "bank",
        name: "Maple Bank",
        type: "institution",
      }),
      makeEntity({
        id: "cafe",
        name: "Corner Cafe",
        type: "commercial",
      }),
      makeEntity({
        id: "alex",
        name: "Alex",
        type: "household",
      }),
    ];
    const accounts = [
      makeAccountRow({
        id: "card",
        name: "Rewards Card",
        owner: "alex",
        ownerName: "Alex",
      }),
      makeAccountRow({
        id: "checking",
        name: "Checking",
        owner: "alex",
        ownerName: "Alex",
      }),
    ];
    const labels = Object.fromEntries(Object.entries(conditionOptions(entities, accounts))
      .map(([field, options]) => [field, options.map(option => option.label)]));
    expect(labels).toEqual({
      owners: ["Alex"],
      payees: ["Alex", "Corner Cafe"],
      accounts: ["Checking", "Rewards Card"],
      institutions: ["Maple Bank"],
    });
  });
});

describe("singlePick", () => {
  it("keeps one splitter: a new pick replaces the old one, clearing leaves none", () => {
    expect(singlePick(NONE_VALUE, ["alex"])).toBe("alex");
    expect(singlePick("alex", ["alex", "jordan"])).toBe("jordan");
    expect(singlePick("alex", ["alex"])).toBe("alex");
    expect(singlePick("alex", [])).toBe(NONE_VALUE);
  });
});
