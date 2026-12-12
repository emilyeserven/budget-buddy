import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ColumnMapper } from "./ColumnMapper";

import { MOCK_CSV_PREVIEW } from "@/lib/mockData";
import { useCsvFormatStore } from "@/stores/csvFormatStore";

/** Open a Radix Select by its accessible name and pick an option. */
function choose(selectName: string, optionName: string) {
  fireEvent.keyDown(
    screen.getByRole("combobox", {
      name: selectName,
    }),
    {
      key: "Enter",
    },
  );
  fireEvent.click(
    screen.getByRole("option", {
      name: optionName,
    }),
  );
}

const saveButton = () =>
  screen.getByRole("button", {
    name: "Save format",
  });

describe("ColumnMapper", () => {
  it("can't save until a date and a total are mapped", () => {
    render(
      <ColumnMapper
        preview={MOCK_CSV_PREVIEW}
        onSaved={vi.fn()}
      />,
    );
    expect(saveButton()).toBeDisabled();
    choose("Map column Date", "date");
    expect(saveButton()).toBeDisabled();
    expect(screen.getByText("Map a total column")).toBeInTheDocument();
    choose("Map column Amount", "total");
    expect(saveButton()).toBeEnabled();
  });

  it("saves the mapped columns under the account's name by default", () => {
    const onSaved = vi.fn();
    render(
      <ColumnMapper
        preview={MOCK_CSV_PREVIEW}
        onSaved={onSaved}
      />,
    );
    choose("Map column Date", "date");
    choose("Map column Amount", "total");
    choose("Account (optional)", "Rewards Card");
    fireEvent.click(saveButton());

    const saved = useCsvFormatStore.getState().formats.at(-1);
    expect(saved).toMatchObject({
      name: "Rewards Card",
      columnMap: [
        {
          columnIndex: 0,
          transactionCol: "date",
        },
        {
          columnIndex: 2,
          transactionCol: "total",
        },
      ],
    });
    expect(onSaved).toHaveBeenCalledWith(saved);
  });
});
