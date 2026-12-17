import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { MultiComboboxField } from "./MultiComboboxField";

const GROUPS = [
  {
    heading: "Household",
    options: [
      {
        value: "00000000-0000-4000-8000-000000000001",
        label: "Alex",
      },
    ],
  },
  {
    heading: "Others",
    options: [
      {
        value: "00000000-0000-4000-8000-000000000022",
        label: "Corner Cafe",
      },
    ],
  },
];

function open(value: string[] = []) {
  const onChange = vi.fn();
  render(
    <MultiComboboxField
      id="splitter"
      label="Split with"
      value={value}
      groups={GROUPS}
      changed={false}
      onChange={onChange}
    />,
  );
  fireEvent.click(screen.getByRole("combobox", {
    name: "Split with",
  }));
  return {
    list: screen.getByRole("listbox"),
    onChange,
  };
}

describe("MultiComboboxField", () => {
  it("lists the picked options' labels on the trigger", () => {
    render(
      <MultiComboboxField
        id="splitter"
        label="Split with"
        value={[GROUPS[1].options[0].value, GROUPS[0].options[0].value]}
        groups={GROUPS}
        changed={false}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByRole("combobox", {
      name: "Split with",
    })).toHaveTextContent("Corner Cafe, Alex");
  });

  it("lists None, then each group's options in order", () => {
    const {
      list,
    } = open();
    expect(within(list).getAllByRole("option").map(option => option.textContent)).toEqual(["None", "Alex", "Corner Cafe"]);
  });

  it("searches option labels, not their hidden ids", () => {
    const {
      list,
    } = open();
    fireEvent.change(screen.getByPlaceholderText("Search split with…"), {
      target: {
        value: "caf",
      },
    });
    expect(within(list).getAllByRole("option").map(option => option.textContent)).toEqual(["Corner Cafe"]);
  });

  it("adds a picked option and keeps the list open", () => {
    const {
      list, onChange,
    } = open([GROUPS[0].options[0].value]);
    fireEvent.click(within(list).getByRole("option", {
      name: "Corner Cafe",
    }));
    expect(onChange).toHaveBeenCalledWith([GROUPS[0].options[0].value, GROUPS[1].options[0].value]);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("removes an already-picked option", () => {
    const {
      list, onChange,
    } = open([GROUPS[0].options[0].value, GROUPS[1].options[0].value]);
    fireEvent.click(within(list).getByRole("option", {
      name: "Alex",
    }));
    expect(onChange).toHaveBeenCalledWith([GROUPS[1].options[0].value]);
  });

  it("clears every pick with None", () => {
    const {
      list, onChange,
    } = open([GROUPS[0].options[0].value]);
    fireEvent.click(within(list).getByRole("option", {
      name: "None",
    }));
    expect(onChange).toHaveBeenCalledWith([]);
  });
});
