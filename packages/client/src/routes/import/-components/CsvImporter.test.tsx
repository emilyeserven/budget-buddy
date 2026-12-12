import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CsvImporter } from "./CsvImporter";

import { MOCK_CSV_PREVIEW } from "@/lib/mockData/csvPreview";
import { useNotificationStore } from "@/stores/notificationStore";
import { renderWithRouter } from "@/test-utils/router";

function upload(name: string) {
  const file = new File(["a,b\n1,2\n"], name, {
    type: "text/csv",
  });
  fireEvent.change(screen.getByLabelText("CSV file"), {
    target: {
      files: [file],
    },
  });
}

const latestNotification = () => useNotificationStore.getState().notifications[0];

describe("CsvImporter", () => {
  it("previews every column and the first rows of an uploaded CSV", async () => {
    await renderWithRouter(<CsvImporter />);
    upload("bank.csv");
    expect(await screen.findByText("First 5 rows of bank.csv")).toBeInTheDocument();
    for (const column of MOCK_CSV_PREVIEW.columns) {
      expect(screen.getByRole("columnheader", {
        name: column,
      })).toBeInTheDocument();
    }
    expect(screen.getAllByRole("row")).toHaveLength(MOCK_CSV_PREVIEW.rows.length + 1);
  });

  it("rejects a non-CSV file without a preview", async () => {
    await renderWithRouter(<CsvImporter />);
    upload("notes.txt");
    expect(latestNotification()?.message).toBe("\"notes.txt\" is not a CSV file");
    expect(screen.queryByText("Preview")).not.toBeInTheDocument();
  });

  it("imports the CSV and records a success notification", async () => {
    await renderWithRouter(<CsvImporter />, {
      paths: ["/transactions"],
    });
    upload("bank.csv");
    fireEvent.click(await screen.findByRole("button", {
      name: "Import",
    }));
    await waitFor(() => {
      expect(latestNotification()?.message).toBe("Imported 5 transactions");
    });
  });
});
