"use server";

import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/lib/auth";
import { createTripForUser } from "@/lib/queries";

const initialState = { error: "" };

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
    return {
      error: error.message || "Failed to create trip.",
    };
  }
}
