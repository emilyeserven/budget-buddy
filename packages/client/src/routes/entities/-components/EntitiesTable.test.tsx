import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { EntitiesTable } from "./EntitiesTable";

import { MOCK_ENTITIES } from "@/lib/mockData";
import { getEntities, resetEntityStore } from "@/lib/mockData/entityStore";
import { renderWithRouter } from "@/test-utils/router";

/** Render the table, open "Corner Cafe" by clicking its row, and return the dialog. */
async function openCornerCafe() {
  await renderWithRouter(<EntitiesTable />);
  fireEvent.click(await screen.findByText("Corner Cafe"));
  return screen.findByRole("dialog", {
    name: "Edit Corner Cafe",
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

describe("EntitiesTable", () => {
  // Saving writes to the module-level mock store; start each test from the seed data.
  beforeEach(resetEntityStore);

  it("lists every entity with formatted split text", async () => {
    await renderWithRouter(<EntitiesTable />);
    expect(await screen.findByText("Riverside Power")).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(MOCK_ENTITIES.length + 1);
    expect(screen.getByText("40%")).toBeInTheDocument();
    expect(screen.getByText("$5.00")).toBeInTheDocument();
  });

  it("shades a changed field and un-shades it when reverted", async () => {
    const dialog = await openCornerCafe();
    const save = within(dialog).getByRole("button", {
      name: "Save",
    });
    expect(save).toBeDisabled();

    const input = renameTo(dialog, "Corner Coffee");
    expect(input.closest("[data-changed]")).not.toBeNull();
    expect(save).toBeEnabled();

    renameTo(dialog, "Corner Cafe");
    expect(input.closest("[data-changed]")).toBeNull();
    expect(save).toBeDisabled();
  });

  it("saves the edit, closes the dialog, and updates the table", async () => {
    const dialog = await openCornerCafe();
    renameTo(dialog, "Corner Coffee ");
    fireEvent.click(within(dialog).getByRole("button", {
      name: "Save",
    }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(within(screen.getByRole("table")).getByText("Corner Coffee")).toBeInTheDocument();
    expect(getEntities().some(entity => entity.name === "Corner Coffee")).toBe(true);
  });

  it("blocks saving a blank name", async () => {
    const dialog = await openCornerCafe();
    renameTo(dialog, " ");
    expect(within(dialog).getByRole("button", {
      name: "Save",
    })).toBeDisabled();
  });

  it("discards edits on cancel", async () => {
    const dialog = await openCornerCafe();
    renameTo(dialog, "Corner Coffee");
    fireEvent.click(within(dialog).getByRole("button", {
      name: "Cancel",
    }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByText("Corner Cafe")).toBeInTheDocument();
    expect(screen.queryByText("Corner Coffee")).not.toBeInTheDocument();
  });

  it("filters by type and clears the filter", async () => {
    await renderWithRouter(<EntitiesTable />);
    await screen.findByText("Corner Cafe");
    fireEvent.click(screen.getByRole("combobox", {
      name: "Type filter",
    }));
    fireEvent.click(within(screen.getByRole("listbox")).getByText("Household"));
    const households = MOCK_ENTITIES.filter(entity => entity.type === "household").length;
    expect(screen.getAllByRole("row")).toHaveLength(households + 1);
    expect(screen.queryByText("Corner Cafe")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", {
      name: "Clear",
    }));
    expect(screen.getAllByRole("row")).toHaveLength(MOCK_ENTITIES.length + 1);
  });
});
