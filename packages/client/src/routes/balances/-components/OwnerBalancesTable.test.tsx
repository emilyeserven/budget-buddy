import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { OwnerBalancesTable } from "./OwnerBalancesTable";

import { makeBalanceTransaction, makeDebtorBalance, makeOwnerBalances } from "@/test-utils/factories";

const balances = makeOwnerBalances({
  ownerName: "Sam",
  debtors: [makeDebtorBalance({
    entityName: "Alex",
    totalOwed: 41.05,
    transactions: [
      makeBalanceTransaction({
        id: "t1",
        name: "Electric bill",
        owed: 33.8,
      }),
      makeBalanceTransaction({
        id: "t2",
        name: "Streaming",
        owed: 7.25,
      }),
    ],
  })],
});

describe("OwnerBalancesTable", () => {
  it("lists each splitter's total under the owner", () => {
    render(<OwnerBalancesTable balances={balances} />);
    expect(screen.getByRole("heading", {
      name: "Owed to Sam",
    })).toBeInTheDocument();
    expect(screen.getByText("$41.05")).toBeInTheDocument();
    expect(screen.queryByText("Electric bill")).not.toBeInTheDocument();
  });

  it("expands a row into its transactions and collapses it again", () => {
    render(<OwnerBalancesTable balances={balances} />);
    const toggle = screen.getByRole("button", {
      name: "Alex",
    });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Electric bill")).toBeInTheDocument();
    expect(screen.getByText("$7.25")).toBeInTheDocument();

    fireEvent.click(screen.getByText("$41.05"));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Electric bill")).not.toBeInTheDocument();
  });
});
