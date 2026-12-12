import type { CreateTransactionInput } from "@app/types";

import { useState } from "react";

import { EntityType } from "@app/types";

import { EntityPicker } from "@/components/EntityPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAccounts } from "@/hooks/useAccounts";
import { useCreateTransaction } from "@/hooks/useTransactions";

const today = () => new Date().toISOString().slice(0, 10);

/** The form's field state, and the create payload once every required field is filled. */
function useTransactionDraft() {
  const [date, setDate] = useState(today);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [accountId, setAccountId] = useState<string | null>(null);
  const [payeeId, setPayeeId] = useState<string | null>(null);
  const total = Number(amount);
  const input: CreateTransactionInput | null
    = name.trim() && date && amount && Number.isFinite(total) && accountId && payeeId
      ? {
        name: name.trim(),
        date,
        total,
        accountId,
        payeeId,
      }
      : null;
  const reset = () => {
    setName("");
    setAmount("");
  };
  return {
    fields: {
      date,
      setDate,
      name,
      setName,
      amount,
      setAmount,
      accountId,
      setAccountId,
      payeeId,
      setPayeeId,
    },
    input,
    reset,
  };
}

function AccountSelect({
  value, onChange,
}: { value: string | null;
  onChange: (id: string) => void; }) {
  const {
    data: accounts = [],
  } = useAccounts();
  return (
    <Select
      value={value ?? ""}
      onValueChange={(next) => {
        if (next) onChange(next);
      }}
    >
      <SelectTrigger aria-label="Account">
        <SelectValue placeholder="Choose account…" />
      </SelectTrigger>
      <SelectContent>
        {accounts.map(account => (
          <SelectItem
            key={account.id}
            value={account.id}
          >
            {account.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Add a transaction by hand: date, name, signed amount, account and payee. */
export function TransactionForm() {
  const create = useCreateTransaction();
  const {
    fields, input, reset,
  } = useTransactionDraft();
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (input) create.mutate(input, {
          onSuccess: reset,
        });
      }}
    >
      <div className="flex flex-wrap gap-2">
        <Input
          className="w-40"
          type="date"
          aria-label="Date"
          value={fields.date}
          onChange={e => fields.setDate(e.target.value)}
        />
        <Input
          className="w-56"
          aria-label="Transaction name"
          placeholder="Name"
          value={fields.name}
          onChange={e => fields.setName(e.target.value)}
        />
        <Input
          className="w-36"
          type="number"
          step="0.01"
          aria-label="Amount"
          placeholder="-12.34"
          title="Negative = money out, positive = money in"
          value={fields.amount}
          onChange={e => fields.setAmount(e.target.value)}
        />
        <AccountSelect
          value={fields.accountId}
          onChange={fields.setAccountId}
        />
      </div>
      <EntityPicker
        label="Payee"
        value={fields.payeeId}
        onChange={fields.setPayeeId}
        newEntityType={EntityType.Commercial}
      />
      <Button
        type="submit"
        disabled={!input || create.isPending}
      >
        Add transaction
      </Button>
    </form>
  );
}
