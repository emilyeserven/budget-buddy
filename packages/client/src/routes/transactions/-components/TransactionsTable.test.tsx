import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TransactionsTable } from "./TransactionsTable";

import { MOCK_TRANSACTIONS } from "@/lib/mockData";
import { MOCK_IDS } from "@/lib/mockData/ids";
import { renderWithRouter } from "@/test-utils/router";

async function renderTable() {
  await renderWithRouter(<TransactionsTable />, {
    paths: ["/import"],
  });
  await screen.findByText("Electric bill");
}

/** Open a filter combobox and tick one option by its label. */
function pick(filter: string, option: string) {
  fireEvent.click(screen.getByRole("combobox", {
    name: new RegExp(`^${filter} filter`),
  }));
  fireEvent.click(within(screen.getByRole("listbox")).getByText(option));
}

const countWhere = (predicate: (transaction: typeof MOCK_TRANSACTIONS[number]) => boolean) =>
  MOCK_TRANSACTIONS.filter(predicate).length;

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

  it("filters by payee, and by payee and account together", async () => {
    await renderTable();
    pick("Payee", "Corner Cafe");
    expect(screen.getAllByRole("row")).toHaveLength(countWhere(t => t.payee === MOCK_IDS.cafe) + 1);
    expect(screen.getByRole("combobox", {
      name: "Payee filter, 1 selected",
    })).toHaveTextContent("Payee (1)");

    fireEvent.keyDown(document.activeElement ?? document.body, {
      key: "Escape",
    });
    pick("Account", "Rewards Card");
    expect(screen.getAllByRole("row")).toHaveLength(
      countWhere(t => t.payee === MOCK_IDS.cafe && t.account === MOCK_IDS.credit) + 1,
    );
  });

  it("filters by the owner of the transaction's account", async () => {
    await renderTable();
    pick("Owner", "Alex");
    expect(screen.getAllByRole("row")).toHaveLength(countWhere(t => t.account === MOCK_IDS.credit) + 1);
  });

  it("clears every filter", async () => {
    await renderTable();
    pick("Payee", "Corner Cafe");
    fireEvent.click(screen.getByRole("button", {
      name: "Clear",
    }));
    expect(screen.getAllByRole("row")).toHaveLength(MOCK_TRANSACTIONS.length + 1);
  });

  it("opens a transaction's details in a drawer and closes it", async () => {
    await renderTable();
    fireEvent.click(screen.getByText("Electric bill"));
    const drawer = await screen.findByRole("dialog", {
      name: "Electric bill",
    });
    expect(within(drawer).getByText("Everyday Checking")).toBeInTheDocument();
    expect(within(drawer).getByText("Me")).toBeInTheDocument();
    expect(within(drawer).getByText("Riverside Power")).toBeInTheDocument();
    expect(within(drawer).getByText("40% w/ Alex")).toBeInTheDocument();
    expect(within(drawer).getByText("-$84.50")).toBeInTheDocument();

    fireEvent.click(within(drawer).getByRole("button", {
      name: "Close",
    }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("shows \"Not split\" and the description for an unsplit transaction", async () => {
    await renderTable();
    fireEvent.click(screen.getByText("Paycheck"));
    const drawer = await screen.findByRole("dialog", {
      name: "Paycheck",
    });
    expect(within(drawer).getByText("Not split")).toBeInTheDocument();
    expect(within(drawer).getByText("Direct deposit")).toBeInTheDocument();
  });
});
