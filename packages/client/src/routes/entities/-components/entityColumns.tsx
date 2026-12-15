import type { Entity } from "@app/types";
import type { ColumnDef } from "@tanstack/react-table";

import {
  DEFAULT_SPLIT_LABELS,
  ENTITY_TYPE_LABELS,
  formatSplitValue,
} from "../-utils/formatEntity";

import { SPLIT_TYPE_LABELS } from "@/lib/format";

/** Read-only column defs for the Entities table; `entities` resolves a default splitter's name. */
export function buildEntityColumns(entities: Entity[]): ColumnDef<Entity>[] {
  const nameOf = (id: string | undefined) => entities.find(entity => entity.id === id)?.name ?? "";

  return [
    {
      accessorKey: "name",
      header: "Name",
    },
    {
      id: "type",
      header: "Type",
      accessorFn: entity => ENTITY_TYPE_LABELS[entity.type],
    },
    {
      id: "defaultSplitter",
      header: "Default splitter",
      accessorFn: entity => nameOf(entity.defaultSplitter),
    },
    {
      id: "defaultSplit",
      header: "Default split",
      accessorFn: entity => (entity.defaultSplit ? DEFAULT_SPLIT_LABELS[entity.defaultSplit] : ""),
    },
    {
      id: "specialSplitType",
      header: "Split type",
      accessorFn: entity => (entity.specialSplitType ? SPLIT_TYPE_LABELS[entity.specialSplitType] : ""),
    },
    {
      id: "specialSplitValue",
      header: "Split value",
      accessorFn: entity => formatSplitValue(entity),
      meta: {
        fill: true,
      },
      cell: ({
        getValue,
      }) => <span className="tabular-nums">{getValue<string>()}</span>,
    },
  ];
}
