import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EntitiesTable } from "./EntitiesTable";

import { renderWithRouter } from "@/test-utils/router";

describe("EntitiesTable", () => {
  it("lists the seeded entities with their type labels", async () => {
    await renderWithRouter(<EntitiesTable />);
    const row = (await screen.findByText("Brightline Systems")).closest("tr");
    expect(row).toHaveTextContent("Employer");
    expect(screen.getByText("Corner Grocer")).toBeInTheDocument();
  });
});
