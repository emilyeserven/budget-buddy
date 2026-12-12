// @vitest-environment node
import type { Account, Entity } from "@app/types";

import { describe, expect, it } from "vitest";

import { buildColumnMap, defaultFormatName, FALLBACK_FORMAT_NAME, formatSourceName } from "./csvFormat";

const entities: Entity[] = [{
  id: "bank",
  name: "Bank",
  type: "commercial",
}];
const accounts: Account[] = [{
  id: "acct",
  name: "Checking",
  institution: "bank",
  type: "checking",
  owner: "me",
}];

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
