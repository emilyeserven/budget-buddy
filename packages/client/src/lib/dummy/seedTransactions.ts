import type { TransactionRow } from "./db";

import { SplitType } from "@app/types";

import { ACCT, ENT, SEED_TIMESTAMP } from "./seedEntities";

/** The seeded history covers these dates (inclusive), so the data is the same on every load. */
const START = "2026-08-17";
const END = "2026-11-14";

/** One calendar day of the seed history. */
interface Day {
  iso: string;
  /** 0 = Sunday … 6 = Saturday. */
  weekday: number;
  dayOfMonth: number;
  /** 1–12. */
  month: number;
  isLastOfMonth: boolean;
  /** Days since START — drives the biweekly/every-N-days rules. */
  index: number;
}

/** A recurring pattern that may emit a transaction on a given day. */
interface SeedRule {
  key: string;
  accountId: string;
  payeeId: string;
  name: string;
  on: (day: Day, rand: () => number) => boolean;
  amount: (day: Day, rand: () => number) => number;
  description: (day: Day) => string;
  time?: (rand: () => number) => string;
  split?: Pick<TransactionRow, "splitterId" | "splitType" | "splitValue">;
}

/** Small deterministic PRNG (mulberry32) so the "random" dummy data is stable across reloads. */
function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6D2B79F5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const between = (rand: () => number, min: number, max: number) =>
  Math.round((min + rand() * (max - min)) * 100) / 100;

const pad = (n: number, width = 2) => String(n).padStart(width, "0");

const refNumber = (day: Day, salt: number) => `${(day.index * 7919 + salt) % 1_000_000_000}`.padStart(10, "0");

const randomTime = (rand: () => number) =>
  `${pad(Math.floor(rand() * 24))}:${pad(Math.floor(rand() * 60))}:${pad(Math.floor(rand() * 60))}`;

/** The monthly card bill, shared by the checking debit and the card credit so both sides match. */
const cardPayment = (day: Day) => 300 + ((day.month * 37) % 250) + 0.18;

const SEED_RULES: SeedRule[] = [
  // ── Everyday Checking ────────────────────────────────────────────────────────────────────────
  {
    key: "payroll",
    accountId: ACCT.checking,
    payeeId: ENT.brightline,
    name: "Brightline Systems payroll",
    on: day => day.index % 14 === 4, // every other Friday (START is a Monday)
    amount: () => 2532.75,
    description: day => `ORIG CO NAME:BRIGHTLINE SYSTEMS CO ENTRY DESCR:PAYROLL SEC:PPD ORIG ID:${refNumber(day, 11)}`,
  },
  {
    key: "rent",
    accountId: ACCT.checking,
    payeeId: ENT.harborView,
    name: "Rent",
    on: day => day.dayOfMonth === 1,
    amount: () => -1850,
    description: day => `ONLINE TRANSFER TO HARBOR VIEW APTS WEB ID: ${refNumber(day, 23)}`,
  },
  {
    key: "electric",
    accountId: ACCT.checking,
    payeeId: ENT.metroPower,
    name: "Electric bill",
    on: day => day.dayOfMonth === 10,
    amount: (_day, rand) => -between(rand, 58, 124),
    description: () => "METRO POWER WEB_PAY",
  },
  {
    key: "water",
    accountId: ACCT.checking,
    payeeId: ENT.riverbendWater,
    name: "Water bill",
    on: day => day.dayOfMonth === 18,
    amount: (_day, rand) => -between(rand, 24, 46),
    description: () => "RIVERBEND WATER CO AUTOPAY",
  },
  {
    key: "invest",
    accountId: ACCT.checking,
    payeeId: ENT.acornfield,
    name: "Round-up investment",
    on: day => day.weekday === 1,
    amount: () => -5,
    description: day => `Acornfield Invest    Transfer   ${refNumber(day, 31).slice(-7)}         WEB ID: 9000142693`,
  },
  {
    key: "card-payment-out",
    accountId: ACCT.checking,
    payeeId: ENT.northstar,
    name: "Card payment",
    on: day => day.dayOfMonth === 20,
    amount: day => -cardPayment(day),
    description: day => `NORTHSTAR CARD ONLINE PMT ${refNumber(day, 47)}`,
  },
  {
    key: "savings-out",
    accountId: ACCT.checking,
    payeeId: ENT.harborCu,
    name: "Transfer to savings",
    on: day => day.dayOfMonth === 15,
    amount: () => -200,
    description: day => `ONLINE TRANSFER TO SAV XXXXX0417 REF #IB${refNumber(day, 53)}`,
  },
  // ── Rainy Day Savings (this export includes a time column) ───────────────────────────────────
  {
    key: "savings-in",
    accountId: ACCT.savings,
    payeeId: ENT.graniteBank,
    name: "Transfer from checking",
    on: day => day.dayOfMonth === 15,
    amount: () => 200,
    description: () => "Deposit — ONLINE TRANSFER FROM CHK",
    time: randomTime,
  },
  {
    key: "interest",
    accountId: ACCT.savings,
    payeeId: ENT.harborCu,
    name: "Interest",
    on: day => day.isLastOfMonth,
    amount: (_day, rand) => between(rand, 0.31, 0.62),
    description: () => "Interest Deposit",
    time: randomTime,
  },
  // ── Northstar Rewards Card ───────────────────────────────────────────────────────────────────
  {
    key: "card-payment-in",
    accountId: ACCT.card,
    payeeId: ENT.graniteBank,
    name: "Payment — thank you",
    on: day => day.dayOfMonth === 20,
    amount: day => cardPayment(day),
    description: () => "PAYMENT - THANK YOU",
  },
  {
    key: "streamly",
    accountId: ACCT.card,
    payeeId: ENT.streamly,
    name: "Streamly subscription",
    on: day => day.dayOfMonth === 5,
    amount: () => -15.49,
    description: () => "STREAMLY.COM        800-555-0142        CA",
  },
  {
    key: "pixelforge",
    accountId: ACCT.card,
    payeeId: ENT.pixelForge,
    name: "PixelForge subscription",
    on: day => day.dayOfMonth === 10,
    amount: () => -21.26,
    description: () => "PIXELFORGE PixelForge Software SAN JOSE            CA",
  },
  {
    key: "phone",
    accountId: ACCT.card,
    payeeId: ENT.nimbusMobile,
    name: "Phone bill",
    on: day => day.dayOfMonth === 22,
    amount: () => -45,
    description: () => "NIMBUS MOBILE AUTOPAY       866-555-0199  WA",
  },
  {
    key: "coffee",
    accountId: ACCT.card,
    payeeId: ENT.dailyGrind,
    name: "Daily Grind Coffee",
    on: (day, rand) => day.weekday >= 1 && day.weekday <= 5 && rand() < 0.35,
    amount: (_day, rand) => -between(rand, 3.5, 7.75),
    description: () => "DAILY GRIND COFFEE #12  SPRINGFIELD         IL",
  },
  {
    key: "fuel",
    accountId: ACCT.card,
    payeeId: ENT.quickFuel,
    name: "QuickFuel",
    on: day => day.weekday === 6,
    amount: (_day, rand) => -between(rand, 31, 56),
    description: () => "QUICKFUEL 0451          SPRINGFIELD         IL",
  },
  {
    key: "dinner",
    accountId: ACCT.card,
    payeeId: ENT.tastyThai,
    name: "Dinner at Tasty Thai",
    on: (day, rand) => day.weekday === 5 && rand() < 0.5,
    amount: (_day, rand) => -between(rand, 42, 94),
    description: () => "TST* TASTY THAI KITCHEN SPRINGFIELD         IL",
    split: {
      splitterId: ENT.jordan,
      splitType: SplitType.Percent,
      splitValue: 50,
    },
  },
  {
    key: "late-fee",
    accountId: ACCT.card,
    payeeId: ENT.northstar,
    name: "Late fee",
    on: day => day.iso === "2026-10-11",
    amount: () => -29,
    description: () => "LATE FEE",
  },
  // ── Joint Debit ──────────────────────────────────────────────────────────────────────────────
  {
    key: "groceries",
    accountId: ACCT.joint,
    payeeId: ENT.cornerGrocer,
    name: "Groceries",
    on: day => day.weekday === 0,
    amount: (_day, rand) => -between(rand, 58, 162),
    description: () => "DEBIT CARD PURCHASE CORNER GROCER #0142 SPRINGFIELD IL",
    split: {
      splitterId: ENT.sam,
      splitType: SplitType.Percent,
      splitValue: 50,
    },
  },
  {
    key: "joint-contribution",
    accountId: ACCT.joint,
    payeeId: ENT.sam,
    name: "Contribution from Sam",
    on: day => day.dayOfMonth === 2,
    amount: () => 450,
    description: day => `ZELLE PAYMENT FROM SAM CONF# ${refNumber(day, 61).slice(-8)}`,
  },
  {
    key: "pharmacy",
    accountId: ACCT.joint,
    payeeId: ENT.riversidePharmacy,
    name: "Riverside Pharmacy",
    on: day => day.index % 19 === 4,
    amount: (_day, rand) => -between(rand, 8, 31),
    description: () => "DEBIT CARD PURCHASE RIVERSIDE PHARMACY 2210 SPRINGFIELD IL",
  },
];

function seedDays(): Day[] {
  const days: Day[] = [];
  const end = new Date(`${END}T00:00:00Z`);
  for (let date = new Date(`${START}T00:00:00Z`); date <= end; date.setUTCDate(date.getUTCDate() + 1)) {
    const next = new Date(date);
    next.setUTCDate(next.getUTCDate() + 1);
    days.push({
      iso: date.toISOString().slice(0, 10),
      weekday: date.getUTCDay(),
      dayOfMonth: date.getUTCDate(),
      month: date.getUTCMonth() + 1,
      isLastOfMonth: next.getUTCDate() === 1,
      index: days.length,
    });
  }
  return days;
}

function toRow(rule: SeedRule, day: Day, rand: () => number): TransactionRow {
  return {
    id: `txn-${day.iso}-${rule.key}`,
    name: rule.name,
    date: day.iso,
    time: rule.time ? rule.time(rand) : null,
    total: rule.amount(day, rand),
    description: rule.description(day),
    accountId: rule.accountId,
    payeeId: rule.payeeId,
    splitterId: rule.split?.splitterId ?? null,
    splitType: rule.split?.splitType ?? null,
    splitValue: rule.split?.splitValue ?? null,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  };
}

/**
 * ~3 months of synthetic history for the seeded accounts. The patterns (biweekly payroll ACH, rent,
 * utilities, subscriptions, card payments mirrored on both accounts, savings interest with times,
 * split groceries/dinners) and the messy bank descriptions imitate real exports. No real data.
 */
export function seedTransactions(): TransactionRow[] {
  const rand = createRandom(20261114);
  const rows: TransactionRow[] = [];
  for (const day of seedDays()) {
    for (const rule of SEED_RULES) {
      if (rule.on(day, rand)) rows.push(toRow(rule, day, rand));
    }
  }
  return rows;
}
