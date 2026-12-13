import type { InstitutionRow } from "@app/types";

import { INSTITUTION_COLUMNS } from "./institutionColumns";

import { DataTable } from "@/components/ui/data-table";
import { useInstitutions } from "@/hooks/useInstitutions";

const NO_INSTITUTIONS: InstitutionRow[] = [];

/**
 * Every institution-type entity in one sortable, read-only table, with the accounts and CSV formats
 * it manages. Institutions are added and renamed on the Entities page. Data is MOCKED.
 */
export function InstitutionsTable() {
  const {
    data: institutions = NO_INSTITUTIONS, isLoading,
  } = useInstitutions();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Institutions</h1>
      {isLoading
        ? <p className="text-muted-foreground">Loading…</p>
        : (
          <DataTable
            columns={INSTITUTION_COLUMNS}
            data={institutions}
            sortable
            emptyMessage="No institutions yet. Set an entity's type to Institution on the Entities page."
          />
        )}
    </div>
  );
}
