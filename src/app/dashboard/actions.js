"use server";

import { redirect } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { requireAuthenticatedUser } from "@/lib/auth";
import { ERROR_CODES, getActionError } from "@/lib/errors";
import { createTripForUser } from "@/lib/queries";

const initialState = { error: "", errorCode: "" };

export async function createTripAction(_prevState = initialState, formData) {
  try {
    const user = await requireAuthenticatedUser();
    const tripName = String(formData.get("tripName") || "");

    await createTripForUser({
      tripName,
      userId: user.id,
    });

    redirect("/dashboard?success=Trip created successfully.");
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    return getActionError(error, ERROR_CODES.UNKNOWN);
  }
}
