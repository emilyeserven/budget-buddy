import type { Entity } from "@app/types";

import { MOCK_IDS } from "./ids";

/**
 * Mock entities: household members, a friend, institutions, merchants, and an employer.
 * Static dummy data for the mocked CSV-import flow (issue #1), served by `lib/api/transactions.ts`.
 * Nothing is read from an uploaded file or persisted; all names and amounts are invented.
 */
export const MOCK_ENTITIES: Entity[] = [
  {
    id: MOCK_IDS.me,
    name: "Me",
    type: "household",
  },
  {
    id: MOCK_IDS.alex,
    name: "Alex",
    type: "household",
  },
  {
    id: MOCK_IDS.jordan,
    name: "Jordan",
    type: "friend",
  },
  {
    id: MOCK_IDS.bank,
    name: "Maple Bank",
    type: "institution",
  },
  {
    id: MOCK_IDS.card,
    name: "Harbor Card Co.",
    type: "institution",
  },
  {
    id: MOCK_IDS.grocer,
    name: "Green Basket Grocers",
    type: "commercial",
    defaultSplitter: MOCK_IDS.alex,
    defaultSplit: "half",
  },
  {
    id: MOCK_IDS.power,
    name: "Riverside Power",
    type: "commercial",
    defaultSplitter: MOCK_IDS.alex,
    defaultSplit: "special",
    specialSplitType: "percent",
    specialSplitValue: 40,
  },
  {
    id: MOCK_IDS.cafe,
    name: "Corner Cafe",
    type: "commercial",
    defaultSplit: "none",
  },
  {
    id: MOCK_IDS.stream,
    name: "StreamBox",
    type: "commercial",
    defaultSplitter: MOCK_IDS.alex,
    defaultSplit: "special",
    specialSplitType: "fixed",
    specialSplitValue: 5,
  },
  {
    id: MOCK_IDS.employer,
    name: "Acme Widgets Inc.",
    type: "commercial",
  },
];
