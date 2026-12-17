import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { TransactionEditForm } from "./TransactionEditForm";

import { MOCK_IDS } from "@/lib/mockData/ids";
import { makeTransactionRow } from "@/test-utils/factories";
import { renderWithRouter } from "@/test-utils/router";

async function renderUnsplit() {
  await renderWithRouter(
    <TransactionEditForm
      transaction={makeTransactionRow({
        total: -84.5,
        payee: MOCK_IDS.power,
        owner: MOCK_IDS.me,
        ownerName: "Me",
      })}
      onDone={vi.fn()}
    />,
  );
}

/** Pick an option in "Split with", opening its list unless it's already open (picking keeps it open). */
async function pickSplitter(name: string) {
  if (!screen.queryByRole("listbox")) fireEvent.click(screen.getByRole("combobox", {
    name: "Split with",
  }));
  fireEvent.click(await within(screen.getByRole("listbox")).findByRole("option", {
    name,
  }));
}

describe("TransactionEditForm", () => {
  it("turns the Custom button into a focused percentage input, and back on Half", async () => {
    await renderUnsplit();
    await pickSplitter("Alex");
    fireEvent.click(screen.getByRole("radio", {
      name: "Custom",
    }));
    const percent = screen.getByLabelText("Split percentage");
    expect(percent).toHaveFocus();
    expect(screen.queryByRole("radio", {
      name: "Custom",
    })).not.toBeInTheDocument();

    fireEvent.change(percent, {
      target: {
        value: "4a",
      },
    });
    expect(percent).toHaveValue("");

    fireEvent.click(screen.getByRole("radio", {
      name: "Half",
    }));
    expect(screen.queryByLabelText("Split percentage")).not.toBeInTheDocument();
    expect(screen.getByRole("radio", {
      name: "Custom",
    })).toBeInTheDocument();
  });

  it("leaves the account owner out of the splitter list", async () => {
    await renderUnsplit();
    fireEvent.click(screen.getByRole("combobox", {
      name: "Split with",
    }));
    const list = screen.getByRole("listbox");
    expect(await within(list).findByRole("option", {
      name: "Alex",
    })).toBeInTheDocument();
    expect(within(list).queryByRole("option", {
      name: "Me",
    })).not.toBeInTheDocument();
  });

  it("collapses a valid custom percentage into a Custom (n%) button that remembers it", async () => {
    await renderUnsplit();
    await pickSplitter("Alex");
    fireEvent.click(screen.getByRole("radio", {
      name: "Custom",
    }));
    const percent = screen.getByLabelText("Split percentage");
    fireEvent.change(percent, {
      target: {
        value: "150",
      },
    });
    fireEvent.blur(percent);
    expect(screen.getByLabelText("Split percentage")).toBeInTheDocument();

    fireEvent.change(percent, {
      target: {
        value: "35",
      },
    });
    fireEvent.blur(percent);
    expect(screen.queryByLabelText("Split percentage")).not.toBeInTheDocument();
    expect(screen.getByRole("radio", {
      name: "Custom (35%)",
    })).toHaveAttribute("aria-checked", "true");

    fireEvent.click(screen.getByRole("radio", {
      name: "Half",
    }));
    expect(screen.getByText("Alex owes Me 50% ($42.25)")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", {
      name: "Custom (35%)",
    }));
    expect(screen.getByLabelText("Split percentage")).toHaveValue("35");
    expect(screen.getByLabelText("Split percentage")).toHaveFocus();
  });

  it("splits in half by default and spells out who owes what", async () => {
    await renderUnsplit();
    await pickSplitter("Alex");
    expect(screen.getByText("Alex owes Me 50% ($42.25)")).toBeInTheDocument();
    expect(screen.getByRole("radio", {
      name: "Half",
    })).toHaveAttribute("aria-checked", "true");
  });

  it("flags a custom percentage only once it's edited and still invalid", async () => {
    await renderUnsplit();
    await pickSplitter("Alex");
    fireEvent.click(screen.getByRole("radio", {
      name: "Custom",
    }));
    const percent = screen.getByLabelText("Split percentage");
    expect(percent).not.toHaveAttribute("aria-invalid");

    fireEvent.change(percent, {
      target: {
        value: "150",
      },
    });
    expect(await screen.findByText("Enter a percentage above 0 and up to 100")).toBeInTheDocument();

    fireEvent.change(percent, {
      target: {
        value: "25",
      },
    });
    expect(await screen.findByText("Alex owes Me 25% ($21.13)")).toBeInTheDocument();
    expect(percent).not.toHaveAttribute("aria-invalid");
  });

  it("offers Split Evenly once a second splitter is picked", async () => {
    await renderUnsplit();
    await pickSplitter("Alex");
    await pickSplitter("Jordan");
    expect(screen.getByRole("checkbox", {
      name: "Split Evenly",
    })).toBeChecked();
    expect(screen.queryByRole("radio", {
      name: "Half",
    })).not.toBeInTheDocument();
    expect(screen.getByText("Me $28.17 · Alex $28.17 · Jordan $28.16")).toBeInTheDocument();
    expect(screen.queryByRole("table", {
      name: "Split shares",
    })).not.toBeInTheDocument();
  });

  it("opens a share table that starts even, flags shares that don't add up and blocks Save", async () => {
    await renderUnsplit();
    await pickSplitter("Alex");
    await pickSplitter("Jordan");
    fireEvent.click(screen.getByRole("checkbox", {
      name: "Split Evenly",
    }));
    const table = await screen.findByRole("table", {
      name: "Split shares",
    });
    expect(within(table).getByLabelText("Me's share")).toHaveValue("28.17");
    expect(within(table).getByRole("img", {
      name: "The shares add up to the transaction total",
    })).toBeInTheDocument();

    fireEvent.change(within(table).getByLabelText("Alex's share"), {
      target: {
        value: "10",
      },
    });
    expect(await within(table).findByRole("img", {
      name: "The shares add up to $66.33, but the transaction total is $84.50",
    })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("button", {
      name: "Save",
    })).toBeDisabled());

    fireEvent.change(within(table).getByLabelText("Alex's share"), {
      target: {
        value: "28.17",
      },
    });
    await waitFor(() => expect(screen.getByRole("button", {
      name: "Save",
    })).toBeEnabled());
  });

  it("converts a share between a fixed amount and a percentage, keeping its amount", async () => {
    await renderUnsplit();
    await pickSplitter("Alex");
    await pickSplitter("Jordan");
    fireEvent.click(screen.getByRole("checkbox", {
      name: "Split Evenly",
    }));
    const table = await screen.findByRole("table", {
      name: "Split shares",
    });
    fireEvent.click(within(within(table).getByRole("radiogroup", {
      name: "Jordan's share type",
    })).getByRole("radio", {
      name: "Percent",
    }));
    expect(within(table).getByLabelText("Jordan's share")).toHaveValue("33.33");
    expect(within(table).getByRole("img", {
      name: "The shares add up to the transaction total",
    })).toBeInTheDocument();
  });

  it("flags a blank share", async () => {
    await renderUnsplit();
    await pickSplitter("Alex");
    await pickSplitter("Jordan");
    fireEvent.click(screen.getByRole("checkbox", {
      name: "Split Evenly",
    }));
    const table = await screen.findByRole("table", {
      name: "Split shares",
    });
    fireEvent.change(within(table).getByLabelText("Me's share"), {
      target: {
        value: "",
      },
    });
    expect(await within(table).findByText("Enter a value")).toBeInTheDocument();
  });
});
