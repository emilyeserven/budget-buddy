import { fireEvent, screen, within } from "@testing-library/react";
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

async function pickSplitter(name: string) {
  fireEvent.click(screen.getByRole("combobox", {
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
});
