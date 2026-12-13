import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { MultiSelectCombobox } from "./MultiSelectCombobox";

const OPTIONS = [
  {
    value: "00000000-0000-4000-8000-000000000022",
    label: "Corner Cafe",
  },
  {
    value: "00000000-0000-4000-8000-000000000020",
    label: "Fresh Grocer",
  },
];

function open(selected: string[] = []) {
  render(
    <MultiSelectCombobox
      label="Payee"
      options={OPTIONS}
      selected={selected}
      onChange={vi.fn()}
    />,
  );
  fireEvent.click(screen.getByRole("combobox", {
    name: /^Payee filter/,
  }));
  return screen.getByRole("listbox");
}

function search(text: string) {
  fireEvent.change(screen.getByPlaceholderText("Search payee…"), {
    target: {
      value: text,
    },
  });
}

describe("MultiSelectCombobox", () => {
  it("searches option labels, not their hidden ids", () => {
    const list = open();
    search("caf");
    expect(within(list).getAllByRole("option").map(option => option.textContent)).toEqual(["Corner Cafe"]);
    search("0000");
    expect(within(list).queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByText("No matches.")).toBeInTheDocument();
  });

  it("marks picked options as checked", () => {
    const list = open([OPTIONS[0].value]);
    expect(within(list).getByRole("option", {
      name: "Corner Cafe",
    })).toHaveAttribute("aria-checked", "true");
    expect(within(list).getByRole("option", {
      name: "Fresh Grocer",
    })).toHaveAttribute("aria-checked", "false");
  });
});
