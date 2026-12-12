import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EntitiesManager } from "./EntitiesManager";

import { renderWithRouter } from "@/test-utils/router";

describe("EntitiesManager", () => {
  it("lists the seeded entities", async () => {
    await renderWithRouter(<EntitiesManager />);
    expect(await screen.findByLabelText("Name of Corner Grocer")).toBeInTheDocument();
    expect(screen.getByLabelText("Name of Brightline Systems")).toBeInTheDocument();
  });

  it("adds a new entity to the table", async () => {
    await renderWithRouter(<EntitiesManager />);
    await screen.findByLabelText("Name of Corner Grocer");
    fireEvent.change(screen.getByLabelText("New entity name"), {
      target: {
        value: "Bike Shop",
      },
    });
    fireEvent.click(screen.getByRole("button", {
      name: "Add",
    }));
    expect(await screen.findByLabelText("Name of Bike Shop")).toBeInTheDocument();
  });
});
