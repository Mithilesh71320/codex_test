"use server";

import { redirect } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { calculateEqualSplit } from "@/lib/calculations";
import { requireAuthenticatedUser } from "@/lib/auth";
import { ERROR_CODES, getActionError } from "@/lib/errors";
import { createExpenseForTrip } from "@/lib/queries";

const initialState = { error: "", errorCode: "" };

export async function addExpenseAction(tripId, _prevState = initialState, formData) {
  try {
    const user = await requireAuthenticatedUser();
    const title = String(formData.get("title") || "");
    const amount = Number(formData.get("amount"));
    const paidBy = String(formData.get("paidBy") || "");
    const splitBetween = formData
      .getAll("splitBetween")
      .map((value) => String(value))
      .filter(Boolean);

    const equalSplits = calculateEqualSplit(amount, splitBetween);

    await createExpenseForTrip({
      tripId,
      actorUserId: user.id,
      title,
      amount,
      paidBy,
      splits: equalSplits,
    });

    redirect(`/trip/${tripId}?success=Expense added successfully.`);
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    return getActionError(error, ERROR_CODES.UNKNOWN);
  }
}
