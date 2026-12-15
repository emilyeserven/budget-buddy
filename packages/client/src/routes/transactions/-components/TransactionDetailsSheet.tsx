import type { TransactionRow } from "@app/types";
import type { ReactNode } from "react";

import { formatSplit } from "../-utils/format";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatCurrency } from "@/lib/format";

interface TransactionDetailsSheetProps {
  /** The transaction to show; the drawer is closed while undefined. */
  transaction: TransactionRow | undefined;
  onClose: () => void;
}

/** Read-only details of one transaction in a right-side drawer (issue #27). */
export function TransactionDetailsSheet({
  transaction, onClose,
}: TransactionDetailsSheetProps) {
  return (
    <Sheet
      open={transaction !== undefined}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent side="right">
        {transaction && <TransactionDetails transaction={transaction} />}
      </SheetContent>
    </Sheet>
  );
}

function TransactionDetails({
  transaction,
}: { transaction: TransactionRow }) {
  return (
    <>
      <SheetHeader>
        <SheetTitle>{transaction.name}</SheetTitle>
        <SheetDescription className="tabular-nums">{`${transaction.date} at ${transaction.time}`}</SheetDescription>
      </SheetHeader>
      <dl className="grid gap-4 px-4">
        <DetailRow label="Total">
          <span className="tabular-nums">{formatCurrency(transaction.total)}</span>
        </DetailRow>
        <DetailRow label="Account">{transaction.accountName}</DetailRow>
        <DetailRow label="Owner">{transaction.ownerName}</DetailRow>
        <DetailRow label="Payee">{transaction.payeeName}</DetailRow>
        <DetailRow label="Split">{formatSplit(transaction) || "Not split"}</DetailRow>
        <DetailRow label="Description">{transaction.description || "—"}</DetailRow>
      </dl>
    </>
  );
}

function DetailRow({
  label, children,
}: { label: string;
  children: ReactNode; }) {
  return (
    <div className="space-y-1">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
