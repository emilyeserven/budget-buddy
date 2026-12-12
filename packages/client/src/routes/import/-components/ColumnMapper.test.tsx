import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ColumnMapper } from "./ColumnMapper";

import { MOCK_CSV_PREVIEW } from "@/lib/mockData";

describe("ColumnMapper", () => {
  it("shows each column's selection and reports a change by column index", () => {
    const onSelectionChange = vi.fn();
    render(
      <ColumnMapper
        preview={MOCK_CSV_PREVIEW}
        selections={["date", "arbitrary", "arbitrary", "arbitrary", "arbitrary"]}
        onSelectionChange={onSelectionChange}
      />,
    );
    expect(screen.getByRole("combobox", {
      name: "Map column Date",
    })).toHaveTextContent("date");

    fireEvent.keyDown(screen.getByRole("combobox", {
      name: "Map column Amount",
    }), {
      key: "Enter",
    });
    fireEvent.click(screen.getByRole("option", {
      name: "total",
    }));
    expect(onSelectionChange).toHaveBeenCalledWith(2, "total");
  });
});
