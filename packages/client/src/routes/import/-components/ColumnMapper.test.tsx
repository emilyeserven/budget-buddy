import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ColumnMapper } from "./ColumnMapper";

import { MOCK_CSV_PREVIEW } from "@/lib/mockData";
import { MOCK_IDS } from "@/lib/mockData/ids";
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
  it("can't save until a date, a total, and an account are chosen", () => {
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
    expect(saveButton()).toBeDisabled();
    expect(screen.getByText("An account is required")).toBeInTheDocument();
    choose("Account", "Rewards Card");
    expect(saveButton()).toBeEnabled();
  });

  it("saves the mapped columns under the account's name, with its institution", () => {
    const onSaved = vi.fn();
    render(
      <ColumnMapper
        preview={MOCK_CSV_PREVIEW}
        onSaved={onSaved}
      />,
    );
    choose("Map column Date", "date");
    choose("Map column Amount", "total");
    choose("Account", "Rewards Card");
    fireEvent.click(saveButton());

    const saved = useCsvFormatStore.getState().formats.at(-1);
    expect(saved).toMatchObject({
      name: "Rewards Card",
      account: MOCK_IDS.credit,
      institution: MOCK_IDS.card,
      columnMap: [
        {
          columnIndex: 0,
          colType: "date",
          colLabel: "Date",
        },
        {
          columnIndex: 1,
          colType: "arbitrary",
          colLabel: "Time",
        },
        {
          columnIndex: 2,
          colType: "total",
          colLabel: "Amount",
        },
        {
          columnIndex: 3,
          colType: "arbitrary",
          colLabel: "Type",
        },
        {
          columnIndex: 4,
          colType: "arbitrary",
          colLabel: "Description",
        },
      ],
    });
    expect(onSaved).toHaveBeenCalledWith(saved);
  });
});
