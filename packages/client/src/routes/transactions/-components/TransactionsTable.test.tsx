import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { TransactionsTable } from "./TransactionsTable";

import { MOCK_TRANSACTIONS } from "@/lib/mockData";
import { MOCK_IDS } from "@/lib/mockData/ids";
import { resetTransactionStore } from "@/lib/mockData/transactionStore";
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
    expect(screen.getByText("Even w/ Alex, Jordan")).toBeInTheDocument();
    expect(screen.getByText("Custom w/ Alex, Jordan")).toBeInTheDocument();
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
    expect(within(drawer).getByRole("link", {
      name: "example.com",
    })).toHaveAttribute("href", "https://example.com/billing/statements/2026-11");

    fireEvent.click(within(drawer).getByRole("button", {
      name: "Close",
    }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("shows the URL's domain in the Link column as a new-tab link, without opening the drawer", async () => {
    await renderTable();
    const headers = screen.getAllByRole("columnheader").map(header => header.textContent);
    expect(headers.indexOf("Link")).toBe(headers.indexOf("Name") + 1);
    expect(screen.getAllByRole("link", {
      name: "example.com",
    })).toHaveLength(countWhere(t => t.url !== undefined));
    const link = screen.getByRole("link", {
      name: "example.com",
    });
    expect(link).toHaveAttribute("href", "https://example.com/billing/statements/2026-11");
    expect(link).toHaveAttribute("target", "_blank");

    fireEvent.click(link);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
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

  describe("editing in the drawer", () => {
    beforeEach(resetTransactionStore);

    async function openEditor(name: string) {
      await renderTable();
      fireEvent.click(screen.getByText(name));
      const drawer = await screen.findByRole("dialog", {
        name,
      });
      fireEvent.click(within(drawer).getByRole("button", {
        name: "Edit",
      }));
      return drawer;
    }

    it("shades a changed field, saves it and shows the update read-only", async () => {
      const drawer = await openEditor("Electric bill");
      const nameInput = within(drawer).getByLabelText("Name");
      fireEvent.change(nameInput, {
        target: {
          value: "Power bill",
        },
      });
      expect(nameInput.closest("[data-changed]")).not.toBeNull();

      fireEvent.click(within(drawer).getByRole("button", {
        name: "Save",
      }));
      const saved = await screen.findByRole("dialog", {
        name: "Power bill",
      });
      expect(within(saved).getByRole("button", {
        name: "Edit",
      })).toBeInTheDocument();
      expect(screen.getAllByText("Power bill").length).toBeGreaterThan(1);
      expect(screen.queryByText("Electric bill")).not.toBeInTheDocument();
    });

    it("keeps Save disabled until something changes, and Cancel discards the draft", async () => {
      const drawer = await openEditor("Electric bill");
      const save = within(drawer).getByRole("button", {
        name: "Save",
      });
      expect(save).toBeDisabled();

      fireEvent.change(within(drawer).getByLabelText("Description"), {
        target: {
          value: "Draft note",
        },
      });
      await waitFor(() => expect(save).toBeEnabled());
      fireEvent.click(within(drawer).getByRole("button", {
        name: "Cancel",
      }));
      expect(within(drawer).queryByText("Draft note")).not.toBeInTheDocument();
      expect(within(drawer).getByText("40% w/ Alex")).toBeInTheDocument();
    });

    it("blocks saving a blank name", async () => {
      const drawer = await openEditor("Electric bill");
      fireEvent.change(within(drawer).getByLabelText("Name"), {
        target: {
          value: " ",
        },
      });
      expect(await within(drawer).findByText("Name is required")).toBeInTheDocument();
      expect(within(drawer).getByRole("button", {
        name: "Save",
      })).toBeDisabled();
    });

    it("clearing the splitter hides the split share and saves the transaction unsplit", async () => {
      const drawer = await openEditor("Electric bill");
      expect(within(drawer).getByRole("radio", {
        name: "Custom (40%)",
      })).toHaveAttribute("aria-checked", "true");
      expect(await within(drawer).findByText("Alex owes Me 40% ($33.80)")).toBeInTheDocument();

      fireEvent.click(within(drawer).getByRole("combobox", {
        name: "Split with",
      }));
      fireEvent.click(await screen.findByRole("option", {
        name: "None",
      }));

      await waitFor(() => expect(within(drawer).queryByRole("radio", {
        name: /^Custom/,
      })).not.toBeInTheDocument());
      expect(within(drawer).queryByText(/owes/)).not.toBeInTheDocument();

      fireEvent.click(within(drawer).getByRole("button", {
        name: "Save",
      }));
      await waitFor(() => expect(screen.queryByText("40% w/ Alex")).not.toBeInTheDocument());
    });

    it("saves an even split between several people and lists each share read-only", async () => {
      const drawer = await openEditor("Electric bill");
      fireEvent.click(within(drawer).getByRole("combobox", {
        name: "Split with",
      }));
      fireEvent.click(await screen.findByRole("option", {
        name: "Jordan",
      }));
      expect(within(drawer).getByRole("checkbox", {
        name: "Split Evenly",
      })).toBeChecked();

      fireEvent.click(within(drawer).getByRole("button", {
        name: "Save",
      }));
      const shares = await within(drawer).findByRole("list", {
        name: "Split shares",
      });
      expect(within(drawer).getByText("Even w/ Alex, Jordan")).toBeInTheDocument();
      expect(within(shares).getAllByRole("listitem").map(item => item.textContent)).toEqual([
        "Me$28.17",
        "Alex$28.17",
        "Jordan$28.16",
      ]);
    });
  });
});
