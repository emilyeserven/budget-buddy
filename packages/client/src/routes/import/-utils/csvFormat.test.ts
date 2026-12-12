// @vitest-environment node
import { describe, expect, it } from "vitest";

import { buildColumnMap, columnMapProblem, defaultFormatName, FALLBACK_FORMAT_NAME, formatSourceNames } from "./csvFormat";

import { makeAccount, makeEntity } from "@/test-utils/factories";

const entities = [makeEntity({
  id: "bank",
  name: "Bank",
})];
const accounts = [makeAccount({
  id: "acct",
  name: "Checking",
  institution: "bank",
})];

describe("formatSourceNames", () => {
  it("resolves the institution and account names independently", () => {
    expect(formatSourceNames({
      account: "acct",
      institution: "bank",
    }, entities, accounts)).toEqual({
      institution: "Bank",
      account: "Checking",
    });
    expect(formatSourceNames({}, entities, accounts)).toEqual({});
  });

  it("falls back to the account's managing institution", () => {
    expect(formatSourceNames({
      account: "acct",
    }, entities, accounts)).toEqual({
      institution: "Bank",
      account: "Checking",
    });
  });
});

describe("defaultFormatName", () => {
  it("uses the account name, then the institution name, then the generic name", () => {
    expect(defaultFormatName({
      account: "acct",
      institution: "bank",
    }, entities, accounts)).toBe("Checking");
    expect(defaultFormatName({
      institution: "bank",
    }, entities, accounts)).toBe("Bank");
    expect(defaultFormatName({}, entities, accounts)).toBe(FALLBACK_FORMAT_NAME);
  });
});

describe("columnMapProblem", () => {
  it("accepts a date (or datetime) plus a total", () => {
    expect(columnMapProblem(["date", "arbitrary", "total"])).toBeUndefined();
    expect(columnMapProblem(["datetime", "total", "name"])).toBeUndefined();
  });

  it("requires a date and a total", () => {
    expect(columnMapProblem(["total", "description"])).toBe("Map a date or datetime column");
    expect(columnMapProblem(["date", "description"])).toBe("Map a total column");
  });

  it("allows any number of arbitrary columns", () => {
    expect(columnMapProblem(["arbitrary", "date", "arbitrary", "total", "arbitrary"])).toBeUndefined();
  });

  it("rejects a field mapped twice, and datetime mixed with date/time", () => {
    expect(columnMapProblem(["date", "date", "total"])).toBe("\"date\" is mapped to more than one column");
    expect(columnMapProblem(["datetime", "time", "total"])).toBe("Map either datetime or date/time, not both");
  });
});

describe("buildColumnMap", () => {
  it("keeps every column, labelled with its header (null when blank)", () => {
    expect(buildColumnMap(["arbitrary", "date", "total"], ["Ref", " Posted ", "  "])).toEqual([
      {
        columnIndex: 0,
        colType: "arbitrary",
        colLabel: "Ref",
      },
      {
        columnIndex: 1,
        colType: "date",
        colLabel: "Posted",
      },
      {
        columnIndex: 2,
        colType: "total",
        colLabel: null,
      },
    ]);
  });
});
