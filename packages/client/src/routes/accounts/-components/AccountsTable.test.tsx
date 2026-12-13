import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { AccountsTable } from "./AccountsTable";

import { MOCK_ACCOUNTS } from "@/lib/mockData";
import { getAccounts, resetAccountStore } from "@/lib/mockData/accountStore";
import { MOCK_IDS } from "@/lib/mockData/ids";
import { useCsvFormatStore } from "@/stores/csvFormatStore";
import { makeCsvFormat } from "@/test-utils/factories";
import { renderWithRouter } from "@/test-utils/router";

/** Render the table, open "Everyday Checking" by clicking its row, and return the dialog. */
async function openChecking() {
  await renderWithRouter(<AccountsTable />);
  fireEvent.click(await screen.findByText("Everyday Checking"));
  return screen.findByRole("dialog", {
    name: "Edit Everyday Checking",
  });
}

function renameTo(dialog: HTMLElement, value: string) {
  const input = within(dialog).getByLabelText("Name");
  fireEvent.change(input, {
    target: {
      value,
    },
  });
  return input;
}

const saveButton = (dialog: HTMLElement) => within(dialog).getByRole("button", {
  name: "Save",
});

describe("AccountsTable", () => {
  // Saving writes to the module-level mock store; start each test from the seed data.
  beforeEach(resetAccountStore);
  it("lists every account with its type, institution, owner and CSV format resolved", async () => {
    await renderWithRouter(<AccountsTable />);
    expect(await screen.findByText("Everyday Checking")).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(MOCK_ACCOUNTS.length + 1);
    expect(screen.getByText("Checking")).toBeInTheDocument();
    expect(screen.getByText("Credit")).toBeInTheDocument();
    expect(screen.getByText("Maple Bank")).toBeInTheDocument();
    expect(screen.getByText("Harbor Card Co.")).toBeInTheDocument();
    expect(screen.getAllByText("Me")).toHaveLength(MOCK_ACCOUNTS.length);
    expect(screen.getByText("Maple Bank checking export")).toBeInTheDocument();
  });

  it("includes a CSV format created in the import flow", async () => {
    useCsvFormatStore.getState().addFormat(makeCsvFormat({
      name: "Rewards Card",
      institution: MOCK_IDS.card,
      account: MOCK_IDS.credit,
    }));
    await renderWithRouter(<AccountsTable />);
    expect(await screen.findByText("Harbor Card export, Rewards Card")).toBeInTheDocument();
  });

  it("shades a changed field and un-shades it when reverted", async () => {
    const dialog = await openChecking();
    expect(saveButton(dialog)).toBeDisabled();

    const input = renameTo(dialog, "Joint Checking");
    expect(input.closest("[data-changed]")).not.toBeNull();
    expect(saveButton(dialog)).toBeEnabled();

    renameTo(dialog, "Everyday Checking");
    expect(input.closest("[data-changed]")).toBeNull();
    expect(saveButton(dialog)).toBeDisabled();
  });

  it("saves a trimmed rename, closes the dialog, and updates the table", async () => {
    const dialog = await openChecking();
    renameTo(dialog, "Joint Checking ");
    fireEvent.click(saveButton(dialog));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(await within(screen.getByRole("table")).findByText("Joint Checking")).toBeInTheDocument();
    expect(getAccounts().some(account => account.name === "Joint Checking")).toBe(true);
  });

  it("blocks saving a blank name", async () => {
    const dialog = await openChecking();
    renameTo(dialog, " ");
    expect(saveButton(dialog)).toBeDisabled();
  });

  it("discards edits on cancel", async () => {
    const dialog = await openChecking();
    renameTo(dialog, "Joint Checking");
    fireEvent.click(within(dialog).getByRole("button", {
      name: "Cancel",
    }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByText("Everyday Checking")).toBeInTheDocument();
    expect(getAccounts().some(account => account.name === "Joint Checking")).toBe(false);
  });
});
