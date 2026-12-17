import type { BalanceTransaction, OwnerBalances } from "@app/types";
import type { ColumnDef } from "@tanstack/react-table";

import { useState } from "react";

import { ChevronRightIcon } from "lucide-react";

import { DataTable } from "@/components/ui/data-table";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

const Amount = ({
  amount,
}: { amount: number }) => <span className="whitespace-nowrap tabular-nums">{formatCurrency(amount)}</span>;

const TRANSACTION_COLUMNS: ColumnDef<BalanceTransaction>[] = [
  {
    accessorKey: "date",
    header: "Date",
    cell: ({
      row,
    }) => <span className="whitespace-nowrap tabular-nums">{row.original.date}</span>,
  },
  {
    accessorKey: "name",
    header: "Transaction",
    meta: {
      fill: true,
    },
  },
  {
    accessorKey: "accountName",
    header: "Account",
  },
  {
    accessorKey: "owed",
    header: "Owed",
    cell: ({
      row,
    }) => <Amount amount={row.original.owed} />,
  },
];

/**
 * One account owner's balances: a row per person who owes them with the total owed. Click a row to
 * expand it into the split transactions behind that total.
 */
export function OwnerBalancesTable({
  balances,
}: { balances: OwnerBalances }) {
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const toggle = (entity: string) => setExpanded((current) => {
    const next = new Set(current);
    if (!next.delete(entity)) next.add(entity);
    return next;
  });
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-semibold">Owed to {balances.ownerName}</h2>
      <div className="overflow-x-auto rounded-md border">
        {/* Fixed layout keeps an expanded row's transactions from widening the table: they scroll instead. */}
        <Table className="table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead>Splitter</TableHead>
              <TableHead className="w-32 text-right">Total owed</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {balances.debtors.map((debtor) => {
              const isOpen = expanded.has(debtor.entity);
              return [
                <TableRow
                  key={debtor.entity}
                  className="cursor-pointer"
                  onClick={() => toggle(debtor.entity)}
                >
                  <TableCell>
                    <button
                      type="button"
                      className="flex items-center gap-1 font-medium"
                      aria-expanded={isOpen}
                      onClick={(event) => {
                        // The row's own click handler toggles; don't toggle twice.
                        event.stopPropagation();
                        toggle(debtor.entity);
                      }}
                    >
                      <ChevronRightIcon
                        aria-hidden
                        className={cn("size-4 transition-transform", isOpen && `
                          rotate-90
                        `)}
                      />
                      {debtor.entityName}
                    </button>
                  </TableCell>
                  <TableCell className="text-right">
                    <Amount amount={debtor.totalOwed} />
                  </TableCell>
                </TableRow>,
                isOpen && (
                  <TableRow
                    key={`${debtor.entity}-transactions`}
                    className="hover:bg-transparent"
                  >
                    <TableCell
                      colSpan={2}
                      className="bg-muted/30 p-3"
                    >
                      <DataTable
                        columns={TRANSACTION_COLUMNS}
                        data={debtor.transactions}
                      />
                    </TableCell>
                  </TableRow>
                ),
              ];
            })}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
