import type { AccountChanges, EditableAccountField } from "../-utils/accountDraft";
import type { Account } from "@app/types";

import { useState } from "react";

import { isAccountFieldChanged, isAccountSavable, setAccountChange, toAccountUpdate } from "../-utils/accountDraft";

import { useUpdateAccount } from "@/hooks/useAccounts";

/**
 * Draft state for the edit-account dialog. Edits accumulate (so changed fields can be shaded) and are
 * saved together by Save, matching the edit-entity dialog.
 */
export function useEditAccountForm(account: Account, onSaved: () => void) {
  const updateAccount = useUpdateAccount();
  const [changes, setChanges] = useState<AccountChanges>({});
  const draft: Account = {
    ...account,
    ...changes,
  };
  const hasChanges = Object.keys(changes).length > 0;

  function setField<K extends EditableAccountField>(field: K, value: Account[K]) {
    setChanges(current => setAccountChange(current, account, field, value));
  }

  function save() {
    updateAccount.mutate(toAccountUpdate(account.id, changes), {
      onSuccess: onSaved,
    });
  }

  return {
    draft,
    setField,
    isChanged: (field: EditableAccountField) => isAccountFieldChanged(changes, field),
    canSave: hasChanges && isAccountSavable(draft) && !updateAccount.isPending,
    save,
  };
}
