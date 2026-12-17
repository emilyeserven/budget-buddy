import type { AccountRow, Entity } from "@app/types";

import { AddSplitRuleForm } from "./AddSplitRuleForm";

import { Dialog, DialogContent } from "@/components/ui/dialog";

interface AddSplitRuleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entities: Entity[];
  accounts: AccountRow[];
}

/** Modal form for a new split rule. Cancel or closing discards it; each opening starts empty. */
export function AddSplitRuleDialog({
  open, onOpenChange, entities, accounts,
}: AddSplitRuleDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent
        // The form outgrows short and phone viewports: scroll inside the dialog.
        className="
          max-h-[calc(100dvh-2rem)] overflow-y-auto
          sm:max-w-xl
        "
      >
        {open && (
          <AddSplitRuleForm
            entities={entities}
            accounts={accounts}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
