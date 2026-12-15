import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AccountsTable } from "./AccountsTable";

import { MOCK_ACCOUNTS } from "@/lib/mockData";
import { MOCK_IDS } from "@/lib/mockData/ids";
import { useCsvFormatStore } from "@/stores/csvFormatStore";
import { makeCsvFormat } from "@/test-utils/factories";
import { renderWithRouter } from "@/test-utils/router";

describe("AccountsTable", () => {
  it("lists every account with its type, institution, owner and CSV format resolved", async () => {
    await renderWithRouter(<AccountsTable />);
    expect(await screen.findByText("Everyday Checking")).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(MOCK_ACCOUNTS.length + 1);
    expect(screen.getByText("Checking")).toBeInTheDocument();
    expect(screen.getByText("Credit")).toBeInTheDocument();
    expect(screen.getByText("Maple Bank")).toBeInTheDocument();
    expect(screen.getByText("Harbor Card Co.")).toBeInTheDocument();
    expect(screen.getByText("Me")).toBeInTheDocument();
    expect(screen.getByText("Alex")).toBeInTheDocument();
    expect(screen.getByText("Maple Bank checking export")).toBeInTheDocument();
  });

  it("includes a CSV format created in the import flow", async () => {
    useCsvFormatStore.getState().addFormat(makeCsvFormat({
      name: "Rewards Card",
      institution: MOCK_IDS.card,
      account: MOCK_IDS.credit,
    }));
    await renderWithRouter(<AccountsTable />);
    expect(await screen.findByText("Harbor Card export, Rewards Card")).toBeInTheDocument();
  });
});
