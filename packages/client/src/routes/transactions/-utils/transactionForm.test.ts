// @vitest-environment node
import { describe, expect, it } from "vitest";

import { toFormValues, toTransactionUpdate, transactionFormSchema } from "./transactionForm";

import { NONE_VALUE } from "@/lib/selectOptions";
import { makeTransaction } from "@/test-utils/factories";

const split = makeTransaction({
  splitter: "alex",
  splitType: "percent",
  splitValue: 40,
  description: "November",
  url: "https://example.com/orders/1234",
});

const issuePaths = (values: ReturnType<typeof toFormValues>) =>
  transactionFormSchema.safeParse(values).error?.issues.map(issue => issue.path.join(".")) ?? [];

describe("toFormValues", () => {
  it("uses the None sentinel and an empty description for unset fields", () => {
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
      splitType: NONE_VALUE,
      splitValue: undefined,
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

  it("requires a split type and value once there's a splitter", () => {
    expect(issuePaths({
      ...toFormValues(split),
      splitType: NONE_VALUE,
      splitValue: undefined,
    })).toEqual(["splitType", "splitValue"]);
  });

  it("ignores the split type and value without a splitter", () => {
    expect(issuePaths({
      ...toFormValues(split),
      splitter: NONE_VALUE,
      splitType: NONE_VALUE,
      splitValue: undefined,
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
