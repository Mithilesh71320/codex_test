"use server";

import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/lib/auth";
import { addMemberToTripByEmail } from "@/lib/queries";

const initialState = { error: "" };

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
      return { error: "Enter a valid email address." };
    }

    await addMemberToTripByEmail({
      tripId,
      actorUserId: user.id,
      memberEmail,
    });

    redirect(`/trip/${tripId}?success=Member added successfully.`);
  } catch (error) {
    return {
      error: error.message || "Failed to add member.",
    };
  }
}
