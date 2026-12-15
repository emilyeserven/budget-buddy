import type { DefaultSplit, Entity, EntityType, SplitType } from "@app/types";

import { DEFAULT_SPLITS, ENTITY_TYPES, SPLIT_TYPES } from "@app/types";

import { useEditEntityForm } from "./useEditEntityForm";
import { DEFAULT_SPLIT_LABELS, ENTITY_TYPE_LABELS } from "../-utils/formatEntity";

import { NumberField, SelectField, TextField } from "@/components/DraftFields";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SPLIT_TYPE_LABELS } from "@/lib/format";
import { NONE_OPTION, NONE_VALUE, fromSelect, toOptions } from "@/lib/selectOptions";

const TYPE_OPTIONS = toOptions(ENTITY_TYPES, ENTITY_TYPE_LABELS);
const DEFAULT_SPLIT_OPTIONS = [NONE_OPTION, ...toOptions(DEFAULT_SPLITS, DEFAULT_SPLIT_LABELS)];
const SPLIT_TYPE_OPTIONS = [NONE_OPTION, ...toOptions(SPLIT_TYPES, SPLIT_TYPE_LABELS)];

interface EditEntityDialogProps {
  /** The entity to edit; the dialog is closed while undefined. */
  entity: Entity | undefined;
  /** Every saved entity — the default-splitter options. */
  entities: Entity[];
  onClose: () => void;
}

/** Modal editor for one entity: changed fields are shaded until Save; Cancel or closing discards. */
export function EditEntityDialog({
  entity, entities, onClose,
}: EditEntityDialogProps) {
  return (
    <Dialog
      open={entity !== undefined}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        {entity && (
          <EditEntityForm
            // Keyed so each opened entity starts from a fresh draft.
            key={entity.id}
            entity={entity}
            entities={entities}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function EditEntityForm({
  entity, entities, onClose,
}: Omit<EditEntityDialogProps, "entity"> & { entity: Entity }) {
  const {
    draft, setField, isChanged, canSave, save,
  } = useEditEntityForm(entity, onClose);
  const isSpecial = draft.defaultSplit === "special";
  const splitterOptions = [NONE_OPTION, ...entities
    .filter(other => other.id !== entity.id)
    .map(other => ({
      value: other.id,
      label: other.name,
    }))];

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (canSave) save();
      }}
    >
      <DialogHeader>
        <DialogTitle>{`Edit ${entity.name}`}</DialogTitle>
        <DialogDescription>Changed fields are highlighted until you save.</DialogDescription>
      </DialogHeader>
      <div
        className="
          grid gap-2
          sm:grid-cols-2
        "
      >
        <TextField
          id="entity-name"
          label="Name"
          value={draft.name}
          changed={isChanged("name")}
          onChange={value => setField("name", value)}
        />
        <SelectField
          id="entity-type"
          label="Type"
          value={draft.type}
          options={TYPE_OPTIONS}
          changed={isChanged("type")}
          onChange={value => setField("type", value as EntityType)}
        />
        <SelectField
          id="entity-default-splitter"
          label="Default splitter"
          value={draft.defaultSplitter ?? NONE_VALUE}
          options={splitterOptions}
          changed={isChanged("defaultSplitter")}
          onChange={value => setField("defaultSplitter", fromSelect(value))}
        />
        <SelectField
          id="entity-default-split"
          label="Default split"
          value={draft.defaultSplit ?? NONE_VALUE}
          options={DEFAULT_SPLIT_OPTIONS}
          changed={isChanged("defaultSplit")}
          onChange={value => setField("defaultSplit", fromSelect<DefaultSplit>(value))}
        />
        <SelectField
          id="entity-split-type"
          label="Split type"
          value={draft.specialSplitType ?? NONE_VALUE}
          options={SPLIT_TYPE_OPTIONS}
          changed={isChanged("specialSplitType")}
          disabled={!isSpecial}
          onChange={value => setField("specialSplitType", fromSelect<SplitType>(value))}
        />
        <NumberField
          id="entity-split-value"
          label="Split value"
          value={draft.specialSplitValue}
          changed={isChanged("specialSplitValue")}
          disabled={!isSpecial}
          onChange={value => setField("specialSplitValue", value)}
        />
      </div>
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={!canSave}
        >
          Save
        </Button>
      </DialogFooter>
    </form>
  );
}
