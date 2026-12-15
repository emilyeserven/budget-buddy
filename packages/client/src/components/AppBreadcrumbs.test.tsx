import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AppBreadcrumbs } from "./AppBreadcrumbs";

import { buildBreadcrumbs } from "@/lib/breadcrumbs";
import { renderWithRouter } from "@/test-utils/router";

describe("AppBreadcrumbs", () => {
  it("links every parent crumb and marks the last as the current page", async () => {
    await renderWithRouter(<AppBreadcrumbs crumbs={buildBreadcrumbs("/institutions/accounts")} />, {
      paths: ["/institutions", "/institutions/accounts"],
    });

    expect(screen.getByRole("link", {
      name: "Home",
    })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", {
      name: "Institutions",
    })).toHaveAttribute("href", "/institutions");
    expect(screen.getByText("Accounts")).toHaveAttribute("aria-current", "page");
  });
});
