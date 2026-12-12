import type { CsvPreview } from "@app/types";

/**
 * The preview every uploaded CSV shows for now, regardless of its contents (issue #1 mocks the
 * import). Shaped like a typical bank export; all values are invented.
 */
export const MOCK_CSV_PREVIEW: CsvPreview = {
  columns: ["Date", "Time", "Amount", "Type", "Description"],
  rows: [
    ["2026-11-12", "04:15:00", "2100.00", "Deposit", "ACME WIDGETS PAYROLL"],
    ["2026-11-10", "09:30:12", "-84.50", "Withdrawal", "RIVERSIDE POWER WEB PAY"],
    ["2026-11-07", "18:22:41", "-42.17", "Withdrawal", "GREEN BASKET GROCERS #12"],
    ["2026-11-03", "12:18:30", "-32.10", "Withdrawal", "GREEN BASKET GROCERS #12"],
    ["2026-11-01", "07:50:09", "-9.75", "Withdrawal", "CORNER CAFE"],
  ],
};
