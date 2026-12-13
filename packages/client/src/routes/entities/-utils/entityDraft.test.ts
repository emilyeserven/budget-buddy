// @vitest-environment node
import { describe, expect, it } from "vitest";

import { applyDraft, draftToUpdates, isFieldDirty, setDraftField, setEntityField } from "./entityDraft";

import { makeEntity } from "@/test-utils/factories";

const entity = makeEntity({
  id: "e1",
  name: "Cafe",
});

describe("setDraftField", () => {
  it("records a changed field as dirty", () => {
    const draft = setDraftField({}, entity, "name", "Corner Cafe");
    expect(isFieldDirty(draft, "e1", "name")).toBe(true);
    expect(isFieldDirty(draft, "e1", "type")).toBe(false);
  });

  it("drops the field and the entity when set back to the saved value", () => {
    const changed = setDraftField({}, entity, "name", "Corner Cafe");
    expect(setDraftField(changed, entity, "name", "Cafe")).toEqual({});
  });

  it("treats clearing an optional field as a change", () => {
    const withSplitter = makeEntity({
      id: "e1",
      defaultSplitter: "alex",
    });
    const draft = setDraftField({}, withSplitter, "defaultSplitter", undefined);
    expect(isFieldDirty(draft, "e1", "defaultSplitter")).toBe(true);
  });
});

describe("setEntityField", () => {
  const special = makeEntity({
    id: "e1",
    defaultSplit: "special",
    specialSplitType: "percent",
    specialSplitValue: 40,
  });

  it("clears the special-split fields when the default split leaves special", () => {
    const draft = setEntityField({}, special, "defaultSplit", "half");
    expect(draft.e1).toEqual({
      defaultSplit: "half",
      specialSplitType: undefined,
      specialSplitValue: undefined,
    });
    expect(isFieldDirty(draft, "e1", "specialSplitValue")).toBe(true);
  });

  it("leaves the special-split fields alone for other edits", () => {
    expect(setEntityField({}, special, "name", "Power")).toEqual({
      e1: {
        name: "Power",
      },
    });
  });
});

describe("applyDraft / draftToUpdates", () => {
  const draft = setDraftField({}, entity, "type", "friend");

  it("overlays the draft on the matching entity only", () => {
    const other = makeEntity({
      id: "e2",
    });
    expect(applyDraft([entity, other], draft)).toEqual([{
      ...entity,
      type: "friend",
    }, other]);
  });

  it("trims edited names", () => {
    expect(draftToUpdates(setDraftField({}, entity, "name", "  Corner Cafe "))).toEqual([{
      id: "e1",
      name: "Corner Cafe",
    }]);
  });

  it("turns the draft into id-keyed updates", () => {
    expect(draftToUpdates(draft)).toEqual([{
      id: "e1",
      type: "friend",
    }]);
  });
});
