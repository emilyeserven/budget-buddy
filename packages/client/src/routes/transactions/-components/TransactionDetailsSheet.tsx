import type { TransactionRow } from "@app/types";

import { useState } from "react";

import { DetailRow } from "./DetailRow";
import { TransactionEditForm } from "./TransactionEditForm";
import { TransactionUrlLink } from "./TransactionUrlLink";
import { formatSplit } from "../-utils/format";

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
        <div className="flex items-center gap-2">
          {transaction.url && <TransactionUrlLink url={transaction.url} />}
          <SheetTitle>{transaction.name}</SheetTitle>
        </div>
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
    <dl className="grid gap-4 px-4">
      <DetailRow label="Total">
        <span className="tabular-nums">{formatCurrency(transaction.total)}</span>
      </DetailRow>
      <DetailRow label="Account">{transaction.accountName}</DetailRow>
      <DetailRow label="Owner">{transaction.ownerName}</DetailRow>
      <DetailRow label="Payee">{transaction.payeeName}</DetailRow>
      <DetailRow label="Split">{formatSplit(transaction) || "Not split"}</DetailRow>
      <DetailRow label="URL">
        {transaction.url
          ? (
            <a
              href={transaction.url}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all text-primary underline underline-offset-4"
            >
              {transaction.url}
            </a>
          )
          : "—"}
      </DetailRow>
      <DetailRow label="Description">{transaction.description || "—"}</DetailRow>
    </dl>
  );
}
