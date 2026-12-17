import { fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { SplitRulesManager } from "./SplitRulesManager";

import { MOCK_IDS } from "@/lib/mockData/ids";
import { useSplitRuleStore } from "@/stores/splitRuleStore";
import { makeSplitRule } from "@/test-utils/factories";
import { renderWithRouter } from "@/test-utils/router";

async function openDialog() {
  await renderWithRouter(<SplitRulesManager />);
  fireEvent.click(screen.getByRole("button", {
    name: "Add rule",
  }));
  return screen.findByRole("dialog");
}

/** Open a combobox by its accessible name and pick options (a multi-select stays open between picks). */
async function pick(dialog: HTMLElement, combobox: string, ...options: string[]) {
  fireEvent.click(within(dialog).getByRole("combobox", {
    name: combobox,
  }));
  for (const option of options) {
    fireEvent.click(await screen.findByRole("option", {
      name: option,
    }));
  }
}

describe("SplitRulesManager", () => {
  beforeEach(() => {
    useSplitRuleStore.setState(useSplitRuleStore.getInitialState(), true);
  });

  it("shows an empty state before any rule exists", async () => {
    await renderWithRouter(<SplitRulesManager />);
    expect(await screen.findByText("No split rules yet.")).toBeInTheDocument();
  });

  it("lists a rule with its conditions, splitter and share resolved", async () => {
    useSplitRuleStore.setState({
      rules: [makeSplitRule({
        name: "Groceries",
        conditions: {
          owners: [MOCK_IDS.me],
          payees: [MOCK_IDS.grocer, MOCK_IDS.cafe],
          accounts: [],
          institutions: [],
        },
        splitter: MOCK_IDS.alex,
        splitValue: 35,
      })],
    });
    await renderWithRouter(<SplitRulesManager />);
    const row = await screen.findByRole("row", {
      name: /^Groceries/,
    });
    expect(within(row).getByText("Account owner: Me")).toBeInTheDocument();
    expect(within(row).getByText("Payee: Green Basket Grocers, Corner Cafe")).toBeInTheDocument();
    expect(within(row).getByText("Alex")).toBeInTheDocument();
    expect(within(row).getByText("35%")).toBeInTheDocument();
  });

  it("flags the name, conditions and splitter when Create is clicked on an empty form", async () => {
    const dialog = await openDialog();
    fireEvent.click(within(dialog).getByRole("button", {
      name: "Create",
    }));
    expect(await within(dialog).findByText("Rule name is required")).toBeInTheDocument();
    expect(within(dialog).getByText("Add at least one condition")).toBeInTheDocument();
    expect(within(dialog).getByText("Choose who to split with")).toBeInTheDocument();
    expect(useSplitRuleStore.getState().rules).toEqual([]);
  });

  it("creates a rule with several payees and a custom share, and lists it", async () => {
    const dialog = await openDialog();
    fireEvent.change(within(dialog).getByLabelText("Rule Name"), {
      target: {
        value: "Eating out",
      },
    });
    await pick(dialog, "Payee", "Corner Cafe", "StreamBox");
    fireEvent.keyDown(screen.getByRole("listbox"), {
      key: "Escape",
    });
    expect(within(dialog).getByText("This rule will match transactions from Corner Cafe and StreamBox.")).toBeInTheDocument();
    await pick(dialog, "Split with", "Alex");
    fireEvent.click(within(dialog).getByRole("radio", {
      name: "Custom",
    }));
    fireEvent.change(within(dialog).getByLabelText("Split percentage"), {
      target: {
        value: "35",
      },
    });
    fireEvent.click(within(dialog).getByRole("button", {
      name: "Create",
    }));

    const row = await screen.findByRole("row", {
      name: /^Eating out/,
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(within(row).getByText("Payee: Corner Cafe, StreamBox")).toBeInTheDocument();
    expect(within(row).getByText("35%")).toBeInTheDocument();
    expect(useSplitRuleStore.getState().rules).toEqual([expect.objectContaining({
      splitter: MOCK_IDS.alex,
      splitType: "percent",
      splitValue: 35,
    })]);
  });
});
