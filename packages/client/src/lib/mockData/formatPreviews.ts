import type { MockMatchedScenario } from "./csvFormats";
import type { CsvPreview } from "@app/types";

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
