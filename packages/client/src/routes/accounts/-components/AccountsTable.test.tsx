import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AccountsTable } from "./AccountsTable";

import { MOCK_ACCOUNTS } from "@/lib/mockData";
import { renderWithRouter } from "@/test-utils/router";

describe("AccountsTable", () => {
  it("lists every account with its type, institution and owner resolved", async () => {
    await renderWithRouter(<AccountsTable />);
    expect(await screen.findByText("Everyday Checking")).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(MOCK_ACCOUNTS.length + 1);
    expect(screen.getByText("Checking")).toBeInTheDocument();
    expect(screen.getByText("Credit")).toBeInTheDocument();
    expect(screen.getByText("Maple Bank")).toBeInTheDocument();
    expect(screen.getByText("Harbor Card Co.")).toBeInTheDocument();
  });
});
