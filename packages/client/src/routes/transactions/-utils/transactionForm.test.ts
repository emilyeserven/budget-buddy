// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  groupSplitterOptions,
  splitSummary,
  toFormValues,
  toTransactionUpdate,
  transactionFormSchema,
} from "./transactionForm";

import { NONE_VALUE } from "@/lib/selectOptions";
import { makeEntity, makeTransaction } from "@/test-utils/factories";

const split = makeTransaction({
  total: -80,
  splitter: "alex",
  splitType: "percent",
  splitValue: 40,
  description: "November",
  url: "https://example.com/orders/1234",
});

const fixedSplit = makeTransaction({
  total: -16,
  splitter: "alex",
  splitType: "fixed",
  splitValue: 4,
});

const issuePaths = (values: ReturnType<typeof toFormValues>) =>
  transactionFormSchema.safeParse(values).error?.issues.map(issue => issue.path.join(".")) ?? [];

describe("toFormValues", () => {
  it("uses the None sentinel, an empty description and a Half split for unset fields", () => {
    const values = toFormValues(makeTransaction({
      description: undefined,
      url: undefined,
      splitter: undefined,
      splitType: undefined,
      splitValue: undefined,
    }));
    expect(values).toMatchObject({
      description: "",
      url: "",
      splitter: NONE_VALUE,
      splitMode: "half",
      splitPercent: undefined,
    });
  });

  it("maps 50% and 100% splits to the Half and Full presets", () => {
    expect(toFormValues({
      ...split,
      splitValue: 50,
    }).splitMode).toBe("half");
    expect(toFormValues({
      ...split,
      splitValue: 100,
    }).splitMode).toBe("full");
  });

  it("maps any other percentage to a custom split", () => {
    expect(toFormValues(split)).toMatchObject({
      splitMode: "custom",
      splitPercent: 40,
    });
  });

  it("converts a fixed-amount split to its percentage of the total", () => {
    expect(toFormValues(fixedSplit)).toMatchObject({
      splitMode: "custom",
      splitPercent: 25,
    });
  });
});

describe("transactionFormSchema", () => {
  it("accepts a saved transaction", () => {
    expect(issuePaths(toFormValues(split))).toEqual([]);
  });

  it("requires a non-blank name", () => {
    expect(issuePaths({
      ...toFormValues(split),
      name: "   ",
    })).toEqual(["name"]);
  });

  it.each(["", "http://example.com", "  https://example.com/orders/1  "])("accepts the URL %j", (url) => {
    expect(issuePaths({
      ...toFormValues(split),
      url,
    })).toEqual([]);
  });

  it.each(["not a url", "javascript:alert(1)", "ftp://example.com/file"])("rejects the URL %j", (url) => {
    expect(issuePaths({
      ...toFormValues(split),
      url,
    })).toEqual(["url"]);
  });

  it("requires a percentage in (0, 100] for a custom split", () => {
    for (const splitPercent of [undefined, 0, 150]) {
      expect(issuePaths({
        ...toFormValues(split),
        splitPercent,
      })).toEqual(["splitPercent"]);
    }
  });

  it("ignores the percentage for a preset or without a splitter", () => {
    const blank = {
      ...toFormValues(split),
      splitPercent: undefined,
    };
    expect(issuePaths({
      ...blank,
      splitMode: "full",
    })).toEqual([]);
    expect(issuePaths({
      ...blank,
      splitter: NONE_VALUE,
    })).toEqual([]);
  });
});

describe("toTransactionUpdate", () => {
  it("sends only the changed fields, with the name trimmed", () => {
    expect(toTransactionUpdate(split, {
      ...toFormValues(split),
      name: "  Power  ",
    })).toEqual({
      id: split.id,
      name: "Power",
    });
  });

  it("sends a trimmed URL", () => {
    expect(toTransactionUpdate(split, {
      ...toFormValues(split),
      url: "  https://example.com/orders/5678 ",
    })).toEqual({
      id: split.id,
      url: "https://example.com/orders/5678",
    });
  });

  it("sends nothing for a field edited back to its saved value", () => {
    expect(toTransactionUpdate(split, toFormValues(split))).toEqual({
      id: split.id,
    });
  });

  it("saves a preset as a percentage", () => {
    expect(toTransactionUpdate(split, {
      ...toFormValues(split),
      splitMode: "half",
    })).toEqual({
      id: split.id,
      splitValue: 50,
    });
  });

  it("leaves an untouched fixed-amount split as it is", () => {
    expect(toTransactionUpdate(fixedSplit, {
      ...toFormValues(fixedSplit),
      name: "Renamed",
    })).toEqual({
      id: fixedSplit.id,
      name: "Renamed",
    });
  });

  it("rewrites an edited fixed-amount split as a percentage", () => {
    expect(toTransactionUpdate(fixedSplit, {
      ...toFormValues(fixedSplit),
      splitPercent: 30,
    })).toEqual({
      id: fixedSplit.id,
      splitType: "percent",
      splitValue: 30,
    });
  });

  it("unsets the split and a blanked description and URL", () => {
    expect(toTransactionUpdate(split, {
      ...toFormValues(split),
      description: " ",
      url: " ",
      splitter: NONE_VALUE,
    })).toEqual({
      id: split.id,
      description: undefined,
      url: undefined,
      splitter: undefined,
      splitType: undefined,
      splitValue: undefined,
    });
  });
});

describe("splitSummary", () => {
  it("states who owes whom the percentage and its share of the total", () => {
    expect(splitSummary({
      splitterName: "Alex",
      ownerName: "Sam",
      percent: 25,
      total: -84.5,
    })).toBe("Alex owes Sam 25% ($21.13)");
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

  it("keeps the owner when they're already the saved splitter", () => {
    const owner = makeEntity({
      id: "alex",
      name: "Alex",
      type: "household",
    });
    expect(groupSplitterOptions([owner], "alex")).toEqual([]);
    expect(groupSplitterOptions([owner], "alex", "alex")[0].options).toEqual([{
      value: "alex",
      label: "Alex",
    }]);
  });
});
