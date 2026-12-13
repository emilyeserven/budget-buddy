// @vitest-environment node
import { describe, expect, it } from "vitest";

import { isEntitySavable, isFieldChanged, setEntityChange, toEntityUpdate } from "./entityDraft";

import { makeEntity } from "@/test-utils/factories";

const entity = makeEntity({
  id: "e1",
  name: "Cafe",
});

const special = makeEntity({
  id: "e1",
  defaultSplit: "special",
  specialSplitType: "percent",
  specialSplitValue: 40,
});

describe("setEntityChange", () => {
  it("records a changed field", () => {
    const changes = setEntityChange({}, entity, "name", "Corner Cafe");
    expect(isFieldChanged(changes, "name")).toBe(true);
    expect(isFieldChanged(changes, "type")).toBe(false);
  });

  it("drops the field when set back to the saved value", () => {
    const changed = setEntityChange({}, entity, "name", "Corner Cafe");
    expect(setEntityChange(changed, entity, "name", "Cafe")).toEqual({});
  });

  it("treats clearing an optional field as a change", () => {
    const withSplitter = makeEntity({
      defaultSplitter: "alex",
    });
    expect(isFieldChanged(setEntityChange({}, withSplitter, "defaultSplitter", undefined), "defaultSplitter")).toBe(true);
  });

  it("clears the special-split fields when the default split leaves special", () => {
    expect(setEntityChange({}, special, "defaultSplit", "half")).toEqual({
      defaultSplit: "half",
      specialSplitType: undefined,
      specialSplitValue: undefined,
    });
  });

  it("leaves the special-split fields alone for other edits", () => {
    expect(setEntityChange({}, special, "name", "Power")).toEqual({
      name: "Power",
    });
  });
});

describe("toEntityUpdate", () => {
  it("adds the id and trims an edited name", () => {
    expect(toEntityUpdate("e1", {
      name: "  Corner Cafe ",
      type: "friend",
    })).toEqual({
      id: "e1",
      name: "Corner Cafe",
      type: "friend",
    });
  });
});

describe("isEntitySavable", () => {
  it("accepts a named entity with a complete special split", () => {
    expect(isEntitySavable(special)).toBe(true);
  });

  it("rejects a blank name", () => {
    expect(isEntitySavable({
      ...entity,
      name: "  ",
    })).toBe(false);
  });

  it("rejects a special split without a value", () => {
    expect(isEntitySavable({
      ...special,
      specialSplitValue: undefined,
    })).toBe(false);
  });
});
