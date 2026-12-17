import type { AccountRow, Entity } from "@app/types";

import { useStore } from "@tanstack/react-form";

import { RuleConditionsSection } from "./RuleConditionsSection";
import { RuleSplitSection } from "./RuleSplitSection";
import { useAddSplitRuleForm } from "./useAddSplitRuleForm";
import { conditionOptions, ruleFieldError } from "../-utils/splitRuleForm";

import { TextField } from "@/components/DraftFields";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { groupSplitterOptions } from "@/lib/splits";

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

function AddSplitRuleForm({
  entities, accounts, onClose,
}: Pick<AddSplitRuleDialogProps, "entities" | "accounts"> & { onClose: () => void }) {
  const form = useAddSplitRuleForm(onClose);
  const submitted = useStore(form.store, state => state.submissionAttempts > 0);

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <DialogHeader>
        <DialogTitle>Add split rule</DialogTitle>
        <DialogDescription>Choose which transactions the rule covers and how to split them.</DialogDescription>
      </DialogHeader>
      <form.Field name="name">
        {field => (
          <TextField
            id="split-rule-name"
            label="Rule Name"
            value={field.state.value}
            changed={false}
            error={ruleFieldError(field.state.meta, submitted)}
            onChange={field.handleChange}
            onBlur={field.handleBlur}
          />
        )}
      </form.Field>
      <RuleConditionsSection
        form={form}
        options={conditionOptions(entities, accounts)}
        submitted={submitted}
      />
      <RuleSplitSection
        form={form}
        splitterGroups={groupSplitterOptions(entities)}
        submitted={submitted}
      />
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
        >
          Cancel
        </Button>
        <form.Subscribe selector={state => state.isSubmitting}>
          {isSubmitting => (
            <Button
              type="submit"
              disabled={isSubmitting}
            >
              Create
            </Button>
          )}
        </form.Subscribe>
      </DialogFooter>
    </form>
  );
}
