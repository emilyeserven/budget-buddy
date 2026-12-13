import { fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { EntitiesTable } from "./EntitiesTable";

import { MOCK_ENTITIES } from "@/lib/mockData";
import { getEntities, resetEntityStore } from "@/lib/mockData/entityStore";
import { renderWithRouter } from "@/test-utils/router";

async function renderAndEdit() {
  await renderWithRouter(<EntitiesTable />);
  await screen.findByText("Corner Cafe");
  fireEvent.click(screen.getByRole("button", {
    name: "Edit",
  }));
  return screen.getByRole("textbox", {
    name: "Name for Corner Cafe",
  });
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

  it("shades a changed cell and un-shades it when reverted", async () => {
    const input = await renderAndEdit();
    fireEvent.change(input, {
      target: {
        value: "Corner Coffee",
      },
    });
    expect(input.closest("td")).toHaveAttribute("data-highlighted");
    expect(screen.getByRole("button", {
      name: "Save (1)",
    })).toBeEnabled();

    fireEvent.change(input, {
      target: {
        value: "Corner Cafe",
      },
    });
    expect(input.closest("td")).not.toHaveAttribute("data-highlighted");
    expect(screen.getByRole("button", {
      name: "Save",
    })).toBeDisabled();
  });

  it("saves edits into the entity list and leaves edit mode", async () => {
    const input = await renderAndEdit();
    fireEvent.change(input, {
      target: {
        value: "Corner Coffee",
      },
    });
    fireEvent.click(screen.getByRole("button", {
      name: "Save (1)",
    }));
    const table = screen.getByRole("table");
    expect(await within(table).findByText("Corner Coffee")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(getEntities().some(entity => entity.name === "Corner Coffee")).toBe(true);
  });

  it("blocks saving a blank name", async () => {
    const input = await renderAndEdit();
    fireEvent.change(input, {
      target: {
        value: " ",
      },
    });
    expect(screen.getByRole("button", {
      name: "Save (1)",
    })).toBeDisabled();
  });

  it("keeps the row order while editing", async () => {
    await renderWithRouter(<EntitiesTable />);
    await screen.findByText("Corner Cafe");
    fireEvent.click(screen.getByRole("columnheader", {
      name: "Name",
    }));
    fireEvent.click(screen.getByRole("button", {
      name: "Edit",
    }));
    const firstRowName = () => within(screen.getAllByRole("row")[1]).getByRole("textbox").getAttribute("aria-label");
    expect(firstRowName()).toBe("Name for Acme Widgets Inc.");

    // Header clicks are ignored, and a draft rename doesn't move its row.
    fireEvent.click(screen.getByRole("columnheader", {
      name: /Name/,
    }));
    fireEvent.change(screen.getByRole("textbox", {
      name: "Name for Acme Widgets Inc.",
    }), {
      target: {
        value: "Zed Widgets",
      },
    });
    expect(firstRowName()).toBe("Name for Acme Widgets Inc.");
  });

  it("discards edits on cancel", async () => {
    const input = await renderAndEdit();
    fireEvent.change(input, {
      target: {
        value: "Corner Coffee",
      },
    });
    fireEvent.click(screen.getByRole("button", {
      name: "Cancel",
    }));
    expect(screen.getByText("Corner Cafe")).toBeInTheDocument();
    expect(screen.queryByText("Corner Coffee")).not.toBeInTheDocument();
  });
});
