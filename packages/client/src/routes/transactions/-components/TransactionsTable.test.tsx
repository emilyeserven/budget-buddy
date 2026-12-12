import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TransactionsTable } from "./TransactionsTable";

import { MOCK_TRANSACTIONS } from "@/lib/mockData/transactions";
import { renderWithRouter } from "@/test-utils/router";

describe("TransactionsTable", () => {
  it("lists every transaction with resolved names and split text", async () => {
    await renderWithRouter(<TransactionsTable />, {
      paths: ["/import"],
    });
    expect(await screen.findByText("Electric bill")).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(MOCK_TRANSACTIONS.length + 1);
    expect(screen.getByText("Riverside Power")).toBeInTheDocument();
    expect(screen.getByText("40% w/ Alex")).toBeInTheDocument();
    expect(screen.getByText("-$84.50")).toBeInTheDocument();
  });
});
