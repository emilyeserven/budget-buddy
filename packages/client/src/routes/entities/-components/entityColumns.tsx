import type { SelectOption } from "./EntityCells";
import type { EditableEntityField } from "../-utils/entityDraft";
import type { DefaultSplit, Entity, EntityType, SplitType } from "@app/types";
import type { ColumnDef } from "@tanstack/react-table";

import { DEFAULT_SPLITS, ENTITY_TYPES, SPLIT_TYPES } from "@app/types";

import { NONE_VALUE, NumberCell, SelectCell, TextCell } from "./EntityCells";
import {
  DEFAULT_SPLIT_LABELS,
  ENTITY_TYPE_LABELS,
  SPLIT_TYPE_LABELS,
  formatSplitValue,
} from "../-utils/formatEntity";

export type SetEntityField = <K extends EditableEntityField>(id: string, field: K, value: Entity[K]) => void;

interface EntityColumnsOptions {
  editing: boolean;
  /** Saved entities — the splitter options and the names shown for a splitter id. */
  entities: Entity[];
  setField: SetEntityField;
}

const toOptions = <T extends string>(values: readonly T[], labels: Record<T, string>): SelectOption[] =>
  values.map(value => ({
    value,
    label: labels[value],
  }));

const TYPE_OPTIONS = toOptions(ENTITY_TYPES, ENTITY_TYPE_LABELS);
const NONE_OPTION: SelectOption = {
  value: NONE_VALUE,
  label: "None",
};
const DEFAULT_SPLIT_OPTIONS = [NONE_OPTION, ...toOptions(DEFAULT_SPLITS, DEFAULT_SPLIT_LABELS)];
const SPLIT_TYPE_OPTIONS = [NONE_OPTION, ...toOptions(SPLIT_TYPES, SPLIT_TYPE_LABELS)];

/** Map the select's "None" sentinel back to an unset field. */
function fromSelect<T extends string>(value: string): T | undefined {
  return value === NONE_VALUE ? undefined : value as T;
}

/**
 * Column defs for the Entities table. View mode renders formatted text; edit mode renders an
 * inline editor per cell bound to the drafted row. Column ids match the entity field they edit, so
 * the table can shade a cell from `isFieldDirty(draft, id, columnId)`.
 */
export function buildEntityColumns({
  editing, entities, setField,
}: EntityColumnsOptions): ColumnDef<Entity>[] {
  // Labels use the saved name so an editor's accessible name doesn't change while typing.
  const nameOf = (id: string | undefined) => entities.find(entity => entity.id === id)?.name ?? "";
  // Sort on the saved values, so rows don't reorder under the cursor while a draft is edited.
  const bySaved = <V,>(read: (entity: Entity) => V) => (row: Entity): V =>
    read(entities.find(entity => entity.id === row.id) ?? row);

  return [
    {
      id: "name",
      accessorFn: bySaved(entity => entity.name),
      header: "Name",
      cell: ({
        row: {
          original: entity,
        },
      }) => (editing
        ? (
          <TextCell
            label={`Name for ${nameOf(entity.id)}`}
            value={entity.name}
            onChange={value => setField(entity.id, "name", value)}
          />
        )
        : entity.name),
    },
    {
      id: "type",
      header: "Type",
      accessorFn: bySaved(entity => ENTITY_TYPE_LABELS[entity.type]),
      cell: ({
        row: {
          original: entity,
        },
      }) => (editing
        ? (
          <SelectCell
            label={`Type for ${nameOf(entity.id)}`}
            value={entity.type}
            options={TYPE_OPTIONS}
            onChange={value => setField(entity.id, "type", value as EntityType)}
          />
        )
        : ENTITY_TYPE_LABELS[entity.type]),
    },
    {
      id: "defaultSplitter",
      header: "Default splitter",
      accessorFn: bySaved(entity => nameOf(entity.defaultSplitter)),
      cell: ({
        row: {
          original: entity,
        },
      }) => (editing
        ? (
          <SelectCell
            label={`Default splitter for ${nameOf(entity.id)}`}
            value={entity.defaultSplitter ?? NONE_VALUE}
            options={[NONE_OPTION, ...entities
              .filter(other => other.id !== entity.id)
              .map(other => ({
                value: other.id,
                label: other.name,
              }))]}
            onChange={value => setField(entity.id, "defaultSplitter", fromSelect(value))}
          />
        )
        : nameOf(entity.defaultSplitter)),
    },
    {
      id: "defaultSplit",
      header: "Default split",
      accessorFn: bySaved(entity => (entity.defaultSplit ? DEFAULT_SPLIT_LABELS[entity.defaultSplit] : "")),
      cell: ({
        row: {
          original: entity,
        },
      }) => (editing
        ? (
          <SelectCell
            label={`Default split for ${nameOf(entity.id)}`}
            value={entity.defaultSplit ?? NONE_VALUE}
            options={DEFAULT_SPLIT_OPTIONS}
            onChange={value => setField(entity.id, "defaultSplit", fromSelect<DefaultSplit>(value))}
          />
        )
        : entity.defaultSplit && DEFAULT_SPLIT_LABELS[entity.defaultSplit]),
    },
    {
      id: "specialSplitType",
      header: "Split type",
      accessorFn: bySaved(entity => (entity.specialSplitType ? SPLIT_TYPE_LABELS[entity.specialSplitType] : "")),
      cell: ({
        row: {
          original: entity,
        },
      }) => (editing
        ? (
          <SelectCell
            label={`Split type for ${nameOf(entity.id)}`}
            value={entity.specialSplitType ?? NONE_VALUE}
            options={SPLIT_TYPE_OPTIONS}
            disabled={entity.defaultSplit !== "special"}
            onChange={value => setField(entity.id, "specialSplitType", fromSelect<SplitType>(value))}
          />
        )
        : entity.specialSplitType && SPLIT_TYPE_LABELS[entity.specialSplitType]),
    },
    {
      id: "specialSplitValue",
      header: "Split value",
      accessorFn: bySaved(entity => formatSplitValue(entity)),
      meta: {
        fill: true,
      },
      cell: ({
        row: {
          original: entity,
        },
      }) => (editing
        ? (
          <NumberCell
            label={`Split value for ${nameOf(entity.id)}`}
            value={entity.specialSplitValue}
            disabled={entity.defaultSplit !== "special"}
            onChange={value => setField(entity.id, "specialSplitValue", value)}
          />
        )
        : <span className="tabular-nums">{formatSplitValue(entity)}</span>),
    },
  ];
}
