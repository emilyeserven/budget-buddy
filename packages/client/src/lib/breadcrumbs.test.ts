// @vitest-environment node
import { describe, expect, it } from "vitest";

import { breadcrumbLabel, buildBreadcrumbs } from "./breadcrumbs";

describe("buildBreadcrumbs", () => {
  it("returns just Home for the root path", () => {
    expect(buildBreadcrumbs("/")).toEqual([{
      to: "/",
      label: "Home",
    }]);
  });

  it("adds a crumb for a top-level page", () => {
    expect(buildBreadcrumbs("/transactions")).toEqual([
      {
        to: "/",
        label: "Home",
      },
      {
        to: "/transactions",
        label: "Transactions",
      },
    ]);
  });

  it("adds a crumb per path prefix for a nested page", () => {
    expect(buildBreadcrumbs("/institutions/accounts")).toEqual([
      {
        to: "/",
        label: "Home",
      },
      {
        to: "/institutions",
        label: "Institutions",
      },
      {
        to: "/institutions/accounts",
        label: "Accounts",
      },
    ]);
  });

  it("ignores a trailing slash", () => {
    expect(buildBreadcrumbs("/transactions/")).toEqual(buildBreadcrumbs("/transactions"));
  });

  it("title-cases a segment with no nav entry", () => {
    expect(buildBreadcrumbs("/budget-plans").at(-1)).toEqual({
      to: "/budget-plans",
      label: "Budget Plans",
    });
  });
});

describe("breadcrumbLabel", () => {
  it("joins the trail after Home", () => {
    expect(breadcrumbLabel(buildBreadcrumbs("/institutions/accounts"))).toBe("Institutions › Accounts");
  });

  it("keeps Home when it is the only crumb", () => {
    expect(breadcrumbLabel(buildBreadcrumbs("/"))).toBe("Home");
  });
});
