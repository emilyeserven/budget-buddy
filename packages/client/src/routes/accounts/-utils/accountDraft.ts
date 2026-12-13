import type { Account, AccountUpdate } from "@app/types";

import { isDraftFieldChanged, withDraftChange } from "@/lib/draftChanges";

/** Account fields the edit dialog can change. CSV formats are linked from the format side instead. */
export type EditableAccountField = "name" | "type" | "institution" | "owner";

/** Unsaved edits to one account. A field present here differs from the saved account. */
export type AccountChanges = Partial<Pick<Account, EditableAccountField>>;

export const setAccountChange = <K extends EditableAccountField>(
  changes: AccountChanges,
  original: Account,
  field: K,
  value: Account[K],
): AccountChanges => withDraftChange<AccountChanges, K>(changes, original, field, value);

export const isAccountFieldChanged = (changes: AccountChanges, field: EditableAccountField): boolean =>
  isDraftFieldChanged(changes, field);

/** The changes as an update payload, with an edited name trimmed. */
export function toAccountUpdate(id: string, changes: AccountChanges): AccountUpdate {
  return {
    id,
    ...changes,
    ...(changes.name === undefined
      ? {}
      : {
        name: changes.name.trim(),
      }),
  };
}

/** A drafted account can be saved once it has a name. */
export function isAccountSavable(account: Account): boolean {
  return account.name.trim() !== "";
}
