// @vitest-environment node
import { describe, expect, it } from "vitest";

import { buildColumnMap, columnMapProblem, defaultFormatName, FALLBACK_FORMAT_NAME, formatSourceName } from "./csvFormat";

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

describe("formatSourceName", () => {
  it("prefers the account over the institution", () => {
    expect(formatSourceName({
      account: "acct",
      institution: "bank",
    }, entities, accounts)).toBe("Checking");
  });

  it("falls back to the institution, then undefined", () => {
    expect(formatSourceName({
      institution: "bank",
    }, entities, accounts)).toBe("Bank");
    expect(formatSourceName({}, entities, accounts)).toBeUndefined();
  });
});

describe("defaultFormatName", () => {
  it("uses the trimmed typed name when present", () => {
    expect(defaultFormatName("  Mine  ", {
      account: "acct",
    }, entities, accounts)).toBe("Mine");
  });

  it("falls back to the source name, then the generic name", () => {
    expect(defaultFormatName(" ", {
      institution: "bank",
    }, entities, accounts)).toBe("Bank");
    expect(defaultFormatName("", {}, entities, accounts)).toBe(FALLBACK_FORMAT_NAME);
  });
});

describe("columnMapProblem", () => {
  it("accepts a date (or datetime) plus a total", () => {
    expect(columnMapProblem(["date", "skip", "total"])).toBeUndefined();
    expect(columnMapProblem(["datetime", "total", "name"])).toBeUndefined();
  });

  it("requires a date and a total", () => {
    expect(columnMapProblem(["total", "description"])).toBe("Map a date or datetime column");
    expect(columnMapProblem(["date", "description"])).toBe("Map a total column");
  });

  it("rejects a field mapped twice, and datetime mixed with date/time", () => {
    expect(columnMapProblem(["date", "date", "total"])).toBe("\"date\" is mapped to more than one column");
    expect(columnMapProblem(["datetime", "time", "total"])).toBe("Map either datetime or date/time, not both");
  });
});

describe("buildColumnMap", () => {
  it("keeps each mapped column's index and drops skipped ones", () => {
    expect(buildColumnMap(["skip", "date", "skip", "total"])).toEqual([
      {
        columnIndex: 1,
        transactionCol: "date",
      },
      {
        columnIndex: 3,
        transactionCol: "total",
      },
    ]);
  });
});
