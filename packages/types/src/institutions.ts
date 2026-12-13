/** Institutions — entities of type `institution`, listed with the accounts and CSV formats they manage. */

/** An institution with the names of what it manages, ready to render in a table. */
export interface InstitutionRow {
  /** The institution's entity id. */
  id: string;
  name: string;
  /** Names of the accounts whose `institution` is this entity. */
  accountNames: string[];
  /** Names of the CSV formats whose `institution` is this entity. */
  csvFormatNames: string[];
}
