"use client";

import { useActionState, useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import { calculateEqualSplit, formatCurrency, getMemberLabel } from "@/lib/calculations";
import { getErrorMessage } from "@/lib/errorMessages";

const initialState = { error: "", errorCode: "" };

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Saving..." : "Save expense"}
    </button>
  );
}

export default function AddExpenseForm({
  members,
  currentUserId,
  memberDirectory,
  addExpenseAction,
}) {
  const [state, formAction] = useActionState(addExpenseAction, initialState);
  const [amount, setAmount] = useState("");
  const [selectedMembers, setSelectedMembers] = useState(
    members.map((member) => member.user_id)
  );
  const [paidBy, setPaidBy] = useState(currentUserId);

  const splitPreview = useMemo(() => {
    return calculateEqualSplit(Number(amount), selectedMembers);
  }, [amount, selectedMembers]);

  function handleMemberToggle(memberUserId) {
    setSelectedMembers((current) => {
      if (current.includes(memberUserId)) {
        return current.filter((userId) => userId !== memberUserId);
      }

      return [...current, memberUserId];
    });
  }

  return (
    <form action={formAction} className="space-y-5 rounded-2xl bg-white p-5 shadow-sm sm:p-6">
      <label className="block text-sm font-medium text-slate-700">
        Title
        <input
          type="text"
          name="title"
          required
          maxLength={120}
          placeholder="Dinner at beach shack"
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none ring-slate-300 transition focus:ring-2"
        />
      </label>

      <label className="block text-sm font-medium text-slate-700">
        Amount (INR)
        <input
          type="number"
          name="amount"
          value={amount}
          min="0.01"
          step="0.01"
          required
          onChange={(event) => setAmount(event.target.value)}
          placeholder="0.00"
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none ring-slate-300 transition focus:ring-2"
        />
      </label>

      <label className="block text-sm font-medium text-slate-700">
        Paid by
        <select
          name="paidBy"
          value={paidBy}
          onChange={(event) => setPaidBy(event.target.value)}
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 outline-none ring-slate-300 transition focus:ring-2"
        >
          {members.map((member) => (
            <option key={member.id} value={member.user_id}>
              {getMemberLabel(member.user_id, currentUserId, memberDirectory)}
            </option>
          ))}
        </select>
      </label>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-700">Split between</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {members.map((member) => {
            const isChecked = selectedMembers.includes(member.user_id);

            return (
              <label
                key={member.id}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${
                  isChecked
                    ? "border-slate-300 bg-slate-50 text-slate-800"
                    : "border-slate-200 bg-white text-slate-600"
                }`}
              >
                <input
                  type="checkbox"
                  name="splitBetween"
                  value={member.user_id}
                  checked={isChecked}
                  onChange={() => handleMemberToggle(member.user_id)}
                  className="h-4 w-4 rounded border-slate-300"
                />
                {getMemberLabel(member.user_id, currentUserId, memberDirectory)}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
        <p className="text-sm font-medium text-slate-700">Equal split preview</p>
        {splitPreview.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">
            Enter amount and select at least one member.
          </p>
        ) : (
          <ul className="mt-2 space-y-1">
            {splitPreview.map((split) => (
              <li key={split.userId} className="text-sm text-slate-600">
                {getMemberLabel(split.userId, currentUserId, memberDirectory)}:{" "}
                <span className="font-medium text-slate-800">
                  {formatCurrency(split.share)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {state.error ? (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
          {getErrorMessage(state.errorCode, state.error)}
          {state.errorCode ? <span className="mt-1 block text-xs opacity-80">{state.errorCode}</span> : null}
        </p>
      ) : null}

      <div className="flex justify-end">
        <SubmitButton />
      </div>
    </form>
  );
}
