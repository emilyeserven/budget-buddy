// @vitest-environment node
import type { OwnedTransaction, TransactionFormValues } from "./transactionForm";

import { describe, expect, it } from "vitest";

import {
  groupSplitterOptions,
  splitSummary,
  toFormValues,
  toTransactionUpdate,
  transactionFormSchema,
} from "./transactionForm";

import { makeEntity, makeTransaction, makeTransactionSplit } from "@/test-utils/factories";

const OWNER = "sam";

const owned = (overrides: Partial<OwnedTransaction> = {}): OwnedTransaction => ({
  ...makeTransaction(),
  owner: OWNER,
  ...overrides,
});

const split = owned({
  total: -80,
  splits: [makeTransactionSplit({
    entity: "alex",
    value: 40,
  })],
  description: "November",
  url: "https://example.com/orders/1234",
});

const fixedSplit = owned({
  total: -16,
  splits: [makeTransactionSplit({
    entity: "alex",
    type: "fixed",
    value: 4,
  })],
});

/** $45 between Sam (the owner), Alex and Jo: $15 each. */
const evenSplit = owned({
  total: -45,
  splits: ["sam", "alex", "jo"].map(entity => makeTransactionSplit({
    entity,
    type: "fixed",
    value: 15,
  })),
});

/** $300: Sam 50%, Alex 25%, Jo a fixed $75. */
const customSplit = owned({
  total: -300,
  splits: [
    makeTransactionSplit({
      entity: "sam",
      value: 50,
    }),
    makeTransactionSplit({
      entity: "alex",
      value: 25,
    }),
    makeTransactionSplit({
      entity: "jo",
      type: "fixed",
      value: 75,
    }),
  ],
});

const issuePaths = (values: TransactionFormValues, total = -80) =>
  transactionFormSchema(total).safeParse(values).error?.issues.map(issue => issue.path.join(".")) ?? [];

describe("toFormValues", () => {
  it("uses an empty description, no splitters and a Half split for unset fields", () => {
    const values = toFormValues(owned({
      description: undefined,
      url: undefined,
      splits: undefined,
    }));
    expect(values).toMatchObject({
      description: "",
      url: "",
      splitters: [],
      splitMode: "half",
      splitPercent: undefined,
      splitEvenly: true,
    });
  });

  it("maps 50% and 100% splits to the Half and Full presets", () => {
    const withPercent = (value: number) => owned({
      splits: [makeTransactionSplit({
        entity: "alex",
        value,
      })],
    });
    expect(toFormValues(withPercent(50)).splitMode).toBe("half");
    expect(toFormValues(withPercent(100)).splitMode).toBe("full");
  });

  it("maps any other percentage to a custom split", () => {
    expect(toFormValues(split)).toMatchObject({
      splitters: ["alex"],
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

  it("reopens an even split between several people as Split Evenly", () => {
    expect(toFormValues(evenSplit)).toMatchObject({
      splitters: ["alex", "jo"],
      splitEvenly: true,
    });
  });

  it("reopens an uneven split as table shares, the owner first", () => {
    expect(toFormValues(customSplit)).toMatchObject({
      splitters: ["alex", "jo"],
      splitEvenly: false,
      shares: [
        {
          entity: "sam",
          type: "percent",
          value: 50,
        },
        {
          entity: "alex",
          type: "percent",
          value: 25,
        },
        {
          entity: "jo",
          type: "fixed",
          value: 75,
        },
      ],
    });
  });

  it("gives an unlisted owner the remainder as a fixed share", () => {
    const values = toFormValues(owned({
      total: -100,
      splits: [
        makeTransactionSplit({
          entity: "alex",
          value: 30,
        }),
        makeTransactionSplit({
          entity: "jo",
          type: "fixed",
          value: 20,
        }),
      ],
    }));
    expect(values.splitEvenly).toBe(false);
    expect(values.shares[0]).toEqual({
      entity: OWNER,
      type: "fixed",
      value: 50,
    });
  });
});

describe("transactionFormSchema", () => {
  it("accepts saved transactions", () => {
    expect(issuePaths(toFormValues(split))).toEqual([]);
    expect(issuePaths(toFormValues(customSplit), customSplit.total)).toEqual([]);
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
      splitters: [],
    })).toEqual([]);
  });

  it("flags a blank, negative or over-100% share", () => {
    const values = toFormValues(customSplit);
    expect(issuePaths({
      ...values,
      shares: [
        {
          ...values.shares[0],
          value: undefined,
        },
        {
          ...values.shares[1],
          value: 101,
        },
        {
          ...values.shares[2],
          value: -1,
        },
      ],
    }, customSplit.total)).toEqual(["shares.0.value", "shares.1.value", "shares.2.value"]);
  });

  it("requires the shares to add up to the total, unless split evenly", () => {
    const values = {
      ...toFormValues(customSplit),
      shares: toFormValues(customSplit).shares.map(share => ({
        ...share,
        type: "fixed" as const,
        value: 10,
      })),
    };
    expect(issuePaths(values, customSplit.total)).toEqual(["shares"]);
    expect(issuePaths({
      ...values,
      splitEvenly: true,
    }, customSplit.total)).toEqual([]);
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
    for (const transaction of [split, fixedSplit, evenSplit, customSplit]) {
      expect(toTransactionUpdate(transaction, toFormValues(transaction))).toEqual({
        id: transaction.id,
      });
    }
  });

  it("saves a preset as a percentage", () => {
    expect(toTransactionUpdate(split, {
      ...toFormValues(split),
      splitMode: "half",
    })).toEqual({
      id: split.id,
      splits: [{
        entity: "alex",
        type: "percent",
        value: 50,
      }],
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
      splits: [{
        entity: "alex",
        type: "percent",
        value: 30,
      }],
    });
  });

  it("saves Split Evenly as fixed amounts for everyone, the owner included", () => {
    expect(toTransactionUpdate(split, {
      ...toFormValues(split),
      splitters: ["alex", "jo"],
      splitEvenly: true,
    }).splits).toEqual([
      {
        entity: OWNER,
        type: "fixed",
        value: 26.67,
      },
      {
        entity: "alex",
        type: "fixed",
        value: 26.67,
      },
      {
        entity: "jo",
        type: "fixed",
        value: 26.66,
      },
    ]);
  });

  it("saves the table's shares as entered", () => {
    const values = toFormValues(customSplit);
    expect(toTransactionUpdate(customSplit, {
      ...values,
      shares: [
        {
          ...values.shares[0],
          value: 40,
        },
        {
          ...values.shares[1],
          value: 35,
        },
        values.shares[2],
      ],
    }).splits).toEqual([
      {
        entity: OWNER,
        type: "percent",
        value: 40,
      },
      {
        entity: "alex",
        type: "percent",
        value: 35,
      },
      {
        entity: "jo",
        type: "fixed",
        value: 75,
      },
    ]);
  });

  it("unsets the split and a blanked description and URL", () => {
    expect(toTransactionUpdate(split, {
      ...toFormValues(split),
      description: " ",
      url: " ",
      splitters: [],
    })).toEqual({
      id: split.id,
      description: undefined,
      url: undefined,
      splits: undefined,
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
});
