import type { TransactionForm } from "./useEditTransactionForm";
import type { ShareDraft } from "../-utils/splitShares";
import type { SplitType, TransactionRow } from "@app/types";

import { shareAmount } from "@app/types";
import { CheckCircle2Icon, XCircleIcon } from "lucide-react";

import {
  convertShare,
  evenShares,
  sharesAddUp,
  sharesTotal,
} from "../-utils/splitShares";
import { splitPeople } from "../-utils/transactionForm";

import { NumberDraftInput } from "@/components/NumberDraftInput";
import { Checkbox } from "@/components/ui/checkbox";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatCurrency } from "@/lib/format";
import { fieldError } from "@/lib/formErrors";
import { cn } from "@/lib/utils";

interface MultiSplitFieldsProps {
  form: TransactionForm;
  transaction: TransactionRow;
  /** Display name for an entity id (the owner included). */
  nameOf: (id: string) => string;
}

/**
 * The split between the owner and several splitters (issue #35): "Split Evenly", or, unchecked, a
 * table that slides open with one share per person and a total row showing whether the shares add up
 * to the transaction total.
 */
export function MultiSplitFields({
  form,
  transaction,
  nameOf,
}: MultiSplitFieldsProps) {
  return (
    <form.Field name="splitEvenly">
      {evenField => (
        <form.Subscribe selector={state => state.values}>
          {(values) => {
            const isEven = evenField.state.value;
            const people = splitPeople(transaction.owner, values.splitters);
            const changed
              = !evenField.state.meta.isDefaultValue
                || (!isEven
                  && JSON.stringify(values.shares)
                  !== JSON.stringify(form.options.defaultValues?.shares));
            return (
              <div
                data-changed={changed || undefined}
                className={cn(
                  "min-w-0 space-y-2 rounded-md p-2",
                  changed
                  && `
                    bg-amber-100
                    dark:bg-amber-900/30
                  `,
                )}
              >
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="transaction-split-evenly"
                    checked={isEven}
                    onCheckedChange={(checked) => {
                      const nextEven = checked === true;
                      // Start the table from the even split, unless it already holds shares that add up.
                      const prefill
                        = !nextEven
                          && !sharesAddUp(values.shares, transaction.total);
                      if (prefill)
                        form.setFieldValue(
                          "shares",
                          evenShares(transaction.total, people),
                        );
                      evenField.handleChange(nextEven);
                    }}
                  />
                  <Label htmlFor="transaction-split-evenly">Split Evenly</Label>
                </div>
                {isEven && (
                  <p className="text-sm text-muted-foreground">
                    {evenShares(transaction.total, people)
                      .map(
                        share =>
                          `${nameOf(share.entity)} ${formatCurrency(share.value)}`,
                      )
                      .join(" · ")}
                  </p>
                )}
                <Collapsible open={!isEven}>
                  <CollapsibleContent
                    className="
                      overflow-hidden
                      data-[state=closed]:animate-collapsible-up
                      data-[state=open]:animate-collapsible-down
                    "
                  >
                    <ShareTable
                      form={form}
                      shares={values.shares}
                      total={transaction.total}
                      nameOf={nameOf}
                    />
                  </CollapsibleContent>
                </Collapsible>
              </div>
            );
          }}
        </form.Subscribe>
      )}
    </form.Field>
  );
}

const TYPE_UNITS: Record<SplitType, "%" | "$"> = {
  percent: "%",
  fixed: "$",
};

function ShareTable({
  form,
  shares,
  total,
  nameOf,
}: {
  form: TransactionForm;
  shares: ShareDraft[];
  total: number;
  nameOf: (id: string) => string;
}) {
  return (
    <Table
      aria-label="Split shares"
      // Compact cells so the table fits the drawer's width.
      className="
        [&_td]:px-1
        sm:[&_td]:px-1.5
        [&_th]:px-1
        sm:[&_th]:px-1.5
      "
    >
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Value</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {shares.map((share, index) => (
          <ShareRow
            key={share.entity}
            form={form}
            index={index}
            share={share}
            name={nameOf(share.entity)}
            total={total}
          />
        ))}
      </TableBody>
      <TableFooter>
        <ShareTotalRow
          shares={shares}
          total={total}
        />
      </TableFooter>
    </Table>
  );
}

/** One person's share: a %/Fixed toggle, the value, and what it works out to. */
function ShareRow({
  form,
  index,
  share,
  name,
  total,
}: {
  form: TransactionForm;
  index: number;
  share: ShareDraft;
  name: string;
  total: number;
}) {
  const errorId = `transaction-share-${index}-error`;
  return (
    <TableRow>
      <TableCell className="font-medium">{name}</TableCell>
      <TableCell>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          aria-label={`${name}'s share type`}
          value={share.type}
          onValueChange={(type) => {
            // Radix reports "" when the active item is clicked again: keep the type.
            if (!type) return;
            form.setFieldValue(
              `shares[${index}]`,
              convertShare(share, type as SplitType, total),
            );
          }}
        >
          <ToggleGroupItem
            value="percent"
            aria-label="Percent"
          >
            %
          </ToggleGroupItem>
          <ToggleGroupItem
            value="fixed"
            aria-label="Fixed"
          >
            {/* "$" on a phone-width drawer so the table fits; "Fixed" where there's room. */}
            <span className="sm:hidden">$</span>
            <span
              className="
                hidden
                sm:inline
              "
            >Fixed
            </span>
          </ToggleGroupItem>
        </ToggleGroup>
      </TableCell>
      <TableCell>
        <form.Field name={`shares[${index}].value`}>
          {(field) => {
            const error = fieldError(field.state.meta);
            return (
              <>
                <NumberDraftInput
                  // Remount when the type flips so the converted value shows.
                  key={share.type}
                  id={`transaction-share-${index}`}
                  aria-label={`${name}'s share`}
                  className="
                    w-16
                    sm:w-20
                  "
                  unit={TYPE_UNITS[share.type]}
                  value={field.state.value}
                  error={error}
                  errorId={errorId}
                  onChange={field.handleChange}
                  onBlur={field.handleBlur}
                />
                {error && (
                  <p
                    id={errorId}
                    className="mt-1 text-xs whitespace-normal text-destructive"
                  >
                    {error}
                  </p>
                )}
              </>
            );
          }}
        </form.Field>
      </TableCell>
      <TableCell className="text-right tabular-nums">
        {formatCurrency(shareAmount(share, total))}
      </TableCell>
    </TableRow>
  );
}

/** The summed shares, with a ✓ / ⊗ icon (and tooltip) for whether they match the transaction total. */
function ShareTotalRow({
  shares,
  total,
}: {
  shares: ShareDraft[];
  total: number;
}) {
  const addsUp = sharesAddUp(shares, total);
  const sum = formatCurrency(sharesTotal(shares, total));
  const message = addsUp
    ? "The shares add up to the transaction total"
    : `The shares add up to ${sum}, but the transaction total is ${formatCurrency(Math.abs(total))}`;
  const Icon = addsUp ? CheckCircle2Icon : XCircleIcon;
  return (
    <TableRow>
      <TableCell colSpan={2}>Total</TableCell>
      {/* The icon gets the Value column's cell (right-aligned against the total) so it doesn't widen Amount. */}
      <TableCell className="text-right">
        <Tooltip>
          <TooltipTrigger asChild>
            <span
              role="img"
              tabIndex={0}
              aria-label={message}
              data-adds-up={addsUp}
              className={cn(
                "inline-flex rounded-full align-middle",
                addsUp
                  ? `
                    text-emerald-600
                    dark:text-emerald-400
                  `
                  : "text-destructive",
              )}
            >
              <Icon className="size-4" />
            </span>
          </TooltipTrigger>
          <TooltipContent>{message}</TooltipContent>
        </Tooltip>
      </TableCell>
      <TableCell className="text-right tabular-nums">{sum}</TableCell>
    </TableRow>
  );
}
