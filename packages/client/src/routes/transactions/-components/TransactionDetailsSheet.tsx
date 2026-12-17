import type { TransactionRow } from "@app/types";

import { useState } from "react";

import { DetailRow } from "./DetailRow";
import { TransactionEditForm } from "./TransactionEditForm";
import { TransactionUrlLink } from "./TransactionUrlLink";
import { formatSplit, splitBreakdown } from "../-utils/format";

import { Button } from "@/components/ui/button";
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

/** One transaction's details in a right-side drawer (issue #27), editable via its Edit button (#5). */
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
        {transaction && (
          <TransactionPanel
            // Keyed so opening another transaction starts read-only with a fresh draft.
            key={transaction.id}
            transaction={transaction}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function TransactionPanel({
  transaction,
}: { transaction: TransactionRow }) {
  const [editing, setEditing] = useState(false);
  return (
    <>
      <SheetHeader>
        <SheetTitle>{transaction.name}</SheetTitle>
        <SheetDescription className="tabular-nums">{`${transaction.date} at ${transaction.time}`}</SheetDescription>
        {!editing && (
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => setEditing(true)}
          >
            Edit
          </Button>
        )}
      </SheetHeader>
      {editing
        ? (
          <TransactionEditForm
            transaction={transaction}
            onDone={() => setEditing(false)}
          />
        )
        : <TransactionDetails transaction={transaction} />}
    </>
  );
}

function TransactionDetails({
  transaction,
}: { transaction: TransactionRow }) {
  return (
    <dl
      className="
        grid min-h-0 flex-1 content-start gap-4 overflow-y-auto px-4 pb-4
      "
    >
      <DetailRow label="Total">
        <span className="tabular-nums">{formatCurrency(transaction.total)}</span>
      </DetailRow>
      <DetailRow label="Account">{transaction.accountName}</DetailRow>
      <DetailRow label="Owner">{transaction.ownerName}</DetailRow>
      <DetailRow label="Payee">{transaction.payeeName}</DetailRow>
      <DetailRow label="Split">
        {formatSplit(transaction) || "Not split"}
        <SplitBreakdown transaction={transaction} />
      </DetailRow>
      <DetailRow label="URL">
        {transaction.url ? <TransactionUrlLink url={transaction.url} /> : "—"}
      </DetailRow>
      <DetailRow label="Description">{transaction.description || "—"}</DetailRow>
    </dl>
  );
}

/** Each person's amount, listed under the split when several people share the transaction. */
function SplitBreakdown({
  transaction,
}: { transaction: TransactionRow }) {
  const shares = splitBreakdown(transaction);
  if (shares.length === 0) return null;
  return (
    <ul
      aria-label="Split shares"
      className="mt-1 space-y-0.5 text-muted-foreground"
    >
      {shares.map(share => (
        <li
          key={share.name}
          className="flex justify-between gap-4"
        >
          <span>{share.name}</span>
          <span className="tabular-nums">{formatCurrency(share.amount)}</span>
        </li>
      ))}
    </ul>
  );
}
