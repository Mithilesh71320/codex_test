"use server";

import { redirect } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { requireAuthenticatedUser } from "@/lib/auth";
import { ERROR_CODES, getActionError } from "@/lib/errors";
import { addMemberToTripByEmail } from "@/lib/queries";

const initialState = { error: "", errorCode: "" };

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    String(value || "")
  );
}

export async function addMemberAction(tripId, _prevState = initialState, formData) {
  try {
    const user = await requireAuthenticatedUser();
    const memberEmail = String(formData.get("memberEmail") || "").trim().toLowerCase();

    if (!isValidEmail(memberEmail)) {
      return getActionError(
        { code: ERROR_CODES.INVALID_EMAIL, message: "Enter a valid email address." },
        ERROR_CODES.INVALID_EMAIL
      );
    }

    await addMemberToTripByEmail({
      tripId,
      actorUserId: user.id,
      memberEmail,
    });

    redirect(`/trip/${tripId}?success=Member added successfully.`);
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    return getActionError(error, ERROR_CODES.UNKNOWN);
  }
}
