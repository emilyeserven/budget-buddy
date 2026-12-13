import type { Account, AccountType, Entity } from "@app/types";

import { ACCOUNT_TYPES } from "@app/types";

import { useEditAccountForm } from "./useEditAccountForm";
import { ACCOUNT_TYPE_LABELS } from "../-utils/formatAccount";

import { SelectField, TextField } from "@/components/FormFields";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toSelectOptions } from "@/lib/selectOptions";

const TYPE_OPTIONS = toSelectOptions(ACCOUNT_TYPES, ACCOUNT_TYPE_LABELS);

interface EditAccountDialogProps {
  /** The account to edit; the dialog is closed while undefined. */
  account: Account | undefined;
  /** Every saved entity — the institution and owner options. */
  entities: Entity[];
  onClose: () => void;
}

/** Modal editor for one account: changed fields are shaded until Save; Cancel or closing discards. */
export function EditAccountDialog({
  account, entities, onClose,
}: EditAccountDialogProps) {
  return (
    <Dialog
      open={account !== undefined}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        {account && (
          <EditAccountForm
            // Keyed so each opened account starts from a fresh draft.
            key={account.id}
            account={account}
            entities={entities}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function EditAccountForm({
  account, entities, onClose,
}: Omit<EditAccountDialogProps, "account"> & { account: Account }) {
  const {
    draft, setField, isChanged, canSave, save,
  } = useEditAccountForm(account, onClose);
  const entityOptions = entities.map(entity => ({
    value: entity.id,
    label: entity.name,
  }));

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (canSave) save();
      }}
    >
      <DialogHeader>
        <DialogTitle>{`Edit ${account.name}`}</DialogTitle>
        <DialogDescription>Changed fields are highlighted until you save.</DialogDescription>
      </DialogHeader>
      <div
        className="
          grid gap-2
          sm:grid-cols-2
        "
      >
        <TextField
          id="account-name"
          label="Name"
          value={draft.name}
          changed={isChanged("name")}
          onChange={value => setField("name", value)}
        />
        <SelectField
          id="account-type"
          label="Type"
          value={draft.type}
          options={TYPE_OPTIONS}
          changed={isChanged("type")}
          onChange={value => setField("type", value as AccountType)}
        />
        <SelectField
          id="account-institution"
          label="Institution"
          value={draft.institution}
          options={entityOptions}
          changed={isChanged("institution")}
          onChange={value => setField("institution", value)}
        />
        <SelectField
          id="account-owner"
          label="Owner"
          value={draft.owner}
          options={entityOptions}
          changed={isChanged("owner")}
          onChange={value => setField("owner", value)}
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
