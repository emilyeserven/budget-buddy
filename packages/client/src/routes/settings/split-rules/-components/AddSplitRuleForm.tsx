import type { AccountRow, Entity } from "@app/types";

import { useStore } from "@tanstack/react-form";

import { RuleConditionsSection } from "./RuleConditionsSection";
import { RuleSplitSection } from "./RuleSplitSection";
import { useAddSplitRuleForm } from "./useAddSplitRuleForm";
import { conditionOptions } from "../-utils/splitRuleForm";

import { TextField } from "@/components/DraftFields";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { fieldError } from "@/lib/formErrors";
import { groupSplitterOptions } from "@/lib/splits";

interface AddSplitRuleFormProps {
  entities: Entity[];
  accounts: AccountRow[];
  /** Called on Cancel and once the rule is created. */
  onClose: () => void;
}

/**
 * The new-split-rule form: a name, the conditions it matches and how to split. Renders inside
 * {@link AddSplitRuleDialog}'s content, which mounts it fresh on every opening.
 */
export function AddSplitRuleForm({
  entities, accounts, onClose,
}: AddSplitRuleFormProps) {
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
            error={fieldError(field.state.meta, submitted)}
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
