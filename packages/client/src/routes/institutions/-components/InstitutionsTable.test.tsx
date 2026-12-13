import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { InstitutionsTable } from "./InstitutionsTable";

import { MOCK_ENTITIES } from "@/lib/mockData";
import { updateEntity } from "@/lib/mockData/entityStore";
import { MOCK_IDS } from "@/lib/mockData/ids";
import { useCsvFormatStore } from "@/stores/csvFormatStore";
import { makeCsvFormat } from "@/test-utils/factories";
import { resetAllStores } from "@/test-utils/resetStores";
import { renderWithRouter } from "@/test-utils/router";

const INSTITUTION_COUNT = MOCK_ENTITIES.filter(entity => entity.type === "institution").length;

describe("InstitutionsTable", () => {
  // Tests below mutate the entity and CSV-format stores; start each one from the seed data.
  beforeEach(resetAllStores);

  it("lists only institution-type entities with their accounts and CSV formats", async () => {
    await renderWithRouter(<InstitutionsTable />);
    expect(await screen.findByText("Maple Bank")).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(INSTITUTION_COUNT + 1);
    expect(screen.getByText("Everyday Checking")).toBeInTheDocument();
    expect(screen.getByText("Maple Bank checking export")).toBeInTheDocument();
    expect(screen.queryByText("Corner Cafe")).not.toBeInTheDocument();
  });

  it("includes an entity once its type is set to institution", async () => {
    updateEntity({
      id: MOCK_IDS.cafe,
      type: "institution",
    });
    await renderWithRouter(<InstitutionsTable />);
    expect(await screen.findByText("Corner Cafe")).toBeInTheDocument();
    expect(screen.getAllByRole("row")).toHaveLength(INSTITUTION_COUNT + 2);
  });

  it("includes a CSV format created in the import flow", async () => {
    useCsvFormatStore.getState().addFormat(makeCsvFormat({
      name: "Rewards Card",
      institution: MOCK_IDS.card,
      account: MOCK_IDS.credit,
    }));
    await renderWithRouter(<InstitutionsTable />);
    expect(await screen.findByText("Harbor Card export, Rewards Card")).toBeInTheDocument();
  });
});
