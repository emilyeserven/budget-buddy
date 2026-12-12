import type { CsvFormat, CsvPreview } from "@app/types";

import { MOCK_IDS } from "./ids";

/**
 * Mock CSV formats (issue #15): one bank-account export and one card export. Their header layouts
 * mirror real-world exports; every name and value is invented. The initial contents of
 * `stores/csvFormatStore.ts` — formats created in the UI are added there and vanish on reload.
 */
export const MOCK_CSV_FORMATS: CsvFormat[] = [
  {
    id: MOCK_IDS.bankFormat,
    name: "Maple Bank checking export",
    institution: MOCK_IDS.bank,
    account: MOCK_IDS.checking,
    columnMap: [
      {
        columnIndex: 0,
        colType: "date",
        colLabel: "Date",
      },
      {
        columnIndex: 1,
        colType: "name",
        colLabel: "Description",
      },
      {
        columnIndex: 2,
        colType: "arbitrary",
        colLabel: "Status",
      },
      {
        columnIndex: 3,
        colType: "arbitrary",
        colLabel: "Currency",
      },
      {
        columnIndex: 4,
        colType: "total",
        colLabel: "Amount",
      },
      {
        columnIndex: 5,
        colType: "arbitrary",
        colLabel: "Ending Balance",
      },
      {
        columnIndex: 6,
        colType: "arbitrary",
        colLabel: "Reference",
      },
    ],
  },
  {
    id: MOCK_IDS.cardFormat,
    name: "Harbor Card export",
    institution: MOCK_IDS.card,
    account: MOCK_IDS.credit,
    columnMap: [
      {
        columnIndex: 0,
        colType: "arbitrary",
        colLabel: "Details",
      },
      {
        columnIndex: 1,
        colType: "date",
        colLabel: "Posting Date",
      },
      {
        columnIndex: 2,
        colType: "name",
        colLabel: "Description",
      },
      {
        columnIndex: 3,
        colType: "total",
        colLabel: "Amount",
      },
      {
        columnIndex: 4,
        colType: "arbitrary",
        colLabel: "Type",
      },
      {
        columnIndex: 5,
        colType: "arbitrary",
        colLabel: "Balance",
      },
      {
        columnIndex: 6,
        colType: "arbitrary",
        colLabel: "Check or Slip #",
      },
    ],
  },
];

/** The mocked format-detection outcomes the import flow offers in place of reading the file. */
export const MOCK_FORMAT_SCENARIOS = ["a", "b", "none"] as const;
export type MockFormatScenario = typeof MOCK_FORMAT_SCENARIOS[number];
export type MockMatchedScenario = Exclude<MockFormatScenario, "none">;

/** Which mock format each matched scenario resolves to. */
export const MOCK_SCENARIO_FORMAT_IDS: Record<MockMatchedScenario, string> = {
  a: MOCK_IDS.bankFormat,
  b: MOCK_IDS.cardFormat,
};

/** The preview a CSV shows when it "matches" Format A or Format B. All values are invented. */
export const MOCK_FORMAT_PREVIEWS: Record<MockMatchedScenario, CsvPreview> = {
  a: {
    columns: ["Date", "Description", "Status", "Currency", "Amount", "Ending Balance", "Reference"],
    rows: [
      ["11/12/2026", "ACME WIDGETS PAYROLL", "Posted", "USD", "2100.00", "3415.62", "REF0001"],
      ["11/10/2026", "RIVERSIDE POWER WEB PAY", "Posted", "USD", "-84.50", "1315.62", "REF0002"],
      ["11/07/2026", "GREEN BASKET GROCERS #12", "Posted", "USD", "-42.17", "1400.12", "REF0003"],
      ["11/03/2026", "GREEN BASKET GROCERS #12", "Posted", "USD", "-32.10", "1442.29", "REF0004"],
      ["11/01/2026", "CORNER CAFE", "Pending", "USD", "-9.75", "1474.39", "REF0005"],
    ],
  },
  b: {
    columns: ["Details", "Posting Date", "Description", "Amount", "Type", "Balance", "Check or Slip #"],
    rows: [
      ["DEBIT", "11/09/2026", "GREEN BASKET GROCERS", "-126.38", "SALE", "", ""],
      ["DEBIT", "11/08/2026", "CORNER CAFE", "-5.25", "SALE", "", ""],
      ["DEBIT", "11/05/2026", "STREAMBOX MONTHLY", "-15.99", "SALE", "", ""],
      ["CREDIT", "11/04/2026", "PAYMENT THANK YOU", "250.00", "PAYMENT", "", ""],
      ["DEBIT", "11/02/2026", "CORNER CAFE", "-4.75", "SALE", "", ""],
    ],
  },
};
