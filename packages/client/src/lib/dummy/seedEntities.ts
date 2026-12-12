import type { AccountRow, EntityRow } from "./db";

import { AccountType, EntityType } from "@app/types";

/** When the seed data was "created" — every seeded row shares it. */
export const SEED_TIMESTAMP = "2026-08-01T12:00:00.000Z";

/** Stable ids for the seeded entities, so seed rules and tests can reference them by name. */
export const ENT = {
  me: "ent-me",
  sam: "ent-sam",
  jordan: "ent-jordan",
  priya: "ent-priya",
  graniteBank: "ent-granite-bank",
  harborCu: "ent-harbor-cu",
  northstar: "ent-northstar",
  acornfield: "ent-acornfield",
  brightline: "ent-brightline",
  harborView: "ent-harbor-view",
  metroPower: "ent-metro-power",
  riverbendWater: "ent-riverbend-water",
  cornerGrocer: "ent-corner-grocer",
  dailyGrind: "ent-daily-grind",
  quickFuel: "ent-quickfuel",
  streamly: "ent-streamly",
  pixelForge: "ent-pixelforge",
  nimbusMobile: "ent-nimbus-mobile",
  tastyThai: "ent-tasty-thai",
  riversidePharmacy: "ent-riverside-pharmacy",
} as const;

/** Stable ids for the seeded accounts. */
export const ACCT = {
  checking: "acct-checking",
  savings: "acct-savings",
  card: "acct-card",
  joint: "acct-joint",
} as const;

const ENTITY_SEED: [string, string, EntityType][] = [
  [ENT.me, "Me", EntityType.Household],
  [ENT.sam, "Sam", EntityType.Household],
  [ENT.jordan, "Jordan", EntityType.Friend],
  [ENT.priya, "Priya", EntityType.Friend],
  [ENT.graniteBank, "Granite Bank", EntityType.Institution],
  [ENT.harborCu, "Harbor Credit Union", EntityType.Institution],
  [ENT.northstar, "Northstar Card Services", EntityType.Institution],
  [ENT.acornfield, "Acornfield Invest", EntityType.Institution],
  [ENT.brightline, "Brightline Systems", EntityType.Employer],
  [ENT.harborView, "Harbor View Apartments", EntityType.Commercial],
  [ENT.metroPower, "Metro Power & Light", EntityType.Commercial],
  [ENT.riverbendWater, "Riverbend Water Co", EntityType.Commercial],
  [ENT.cornerGrocer, "Corner Grocer", EntityType.Commercial],
  [ENT.dailyGrind, "Daily Grind Coffee", EntityType.Commercial],
  [ENT.quickFuel, "QuickFuel", EntityType.Commercial],
  [ENT.streamly, "Streamly", EntityType.Commercial],
  [ENT.pixelForge, "PixelForge Software", EntityType.Commercial],
  [ENT.nimbusMobile, "Nimbus Mobile", EntityType.Commercial],
  [ENT.tastyThai, "Tasty Thai Kitchen", EntityType.Commercial],
  [ENT.riversidePharmacy, "Riverside Pharmacy", EntityType.Commercial],
];

export function seedEntities(): EntityRow[] {
  return ENTITY_SEED.map(([id, name, type]) => ({
    id,
    name,
    type,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  }));
}

const ACCOUNT_SEED: [string, string, AccountType, string, string, boolean][] = [
  [ACCT.checking, "Everyday Checking", AccountType.Checking, ENT.graniteBank, ENT.me, false],
  [ACCT.savings, "Rainy Day Savings", AccountType.Savings, ENT.harborCu, ENT.me, false],
  // Card exports list charges as positive amounts, like the real card CSV this is modeled on.
  [ACCT.card, "Northstar Rewards Card", AccountType.Credit, ENT.northstar, ENT.me, true],
  [ACCT.joint, "Joint Debit", AccountType.Debit, ENT.graniteBank, ENT.sam, false],
];

export function seedAccounts(): AccountRow[] {
  return ACCOUNT_SEED.map(([id, name, type, institutionId, ownerId, invertAmounts]) => ({
    id,
    name,
    type,
    institutionId,
    ownerId,
    invertAmounts,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP,
  }));
}
