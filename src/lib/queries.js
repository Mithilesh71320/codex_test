import { getSupabaseServerClient } from "@/lib/supabaseServer";
import { createAppError, ERROR_CODES } from "@/lib/errors";

function normalizeText(value) {
  return String(value || "").trim();
}

function toNumeric(value) {
  return Number(Number(value || 0).toFixed(2));
}

async function assertTripMembership({ supabase, tripId, userId }) {
  const { data, error } = await supabase
    .from("trip_members")
    .select("id")
    .eq("trip_id", tripId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw createAppError(ERROR_CODES.UNKNOWN, error.message);
  }

  if (!data) {
    throw createAppError(
      ERROR_CODES.TRIP_ACCESS_DENIED,
      "You do not have access to this trip."
    );
  }
}

async function getTripMemberProfiles({ supabase, tripId }) {
  const { data, error } = await supabase.rpc("get_trip_member_profiles", {
    target_trip_id: tripId,
  });

  if (error) {
    if (error.code === "PGRST202") {
      // Keep app usable even if DB migration is pending.
      return [];
    }

    throw createAppError(ERROR_CODES.UNKNOWN, error.message);
  }

  return data || [];
}

export async function createTripForUser({ tripName, userId }) {
  const name = normalizeText(tripName);

  if (!name) {
    throw createAppError(ERROR_CODES.INVALID_TRIP_NAME, "Trip name is required.");
  }

  const supabase = await getSupabaseServerClient();

  const { data: trip, error: tripError } = await supabase
    .from("trips")
    .insert({
      name,
      created_by: userId,
    })
    .select("id, name, created_by, created_at")
    .single();

  if (tripError) {
    throw createAppError(ERROR_CODES.UNKNOWN, tripError.message);
  }

  const { error: memberError } = await supabase.from("trip_members").insert({
    trip_id: trip.id,
    user_id: userId,
  });

  if (memberError) {
    await supabase.from("trips").delete().eq("id", trip.id);
    throw createAppError(ERROR_CODES.UNKNOWN, memberError.message);
  }

  return trip;
}

export async function getTripsForUser({ userId }) {
  const supabase = await getSupabaseServerClient();

  const { data, error } = await supabase
    .from("trips")
    .select("id, name, created_by, created_at, trip_members!inner(user_id)")
    .eq("trip_members.user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw createAppError(ERROR_CODES.UNKNOWN, error.message);
  }

  return data || [];
}

export async function getTripByIdForUser({ tripId, userId }) {
  const supabase = await getSupabaseServerClient();

  const { data, error } = await supabase
    .from("trips")
    .select("id, name, created_by, created_at, trip_members!inner(user_id)")
    .eq("id", tripId)
    .eq("trip_members.user_id", userId)
    .maybeSingle();

  if (error) {
    throw createAppError(ERROR_CODES.UNKNOWN, error.message);
  }

  if (!data) {
    throw createAppError(ERROR_CODES.TRIP_NOT_FOUND, "Trip not found.");
  }

  return data;
}

export async function getTripMembers({ tripId, userId }) {
  const supabase = await getSupabaseServerClient();
  await assertTripMembership({ supabase, tripId, userId });

  const { data: members, error } = await supabase
    .from("trip_members")
    .select("id, trip_id, user_id, joined_at")
    .eq("trip_id", tripId)
    .order("joined_at", { ascending: true });

  if (error) {
    throw createAppError(ERROR_CODES.UNKNOWN, error.message);
  }

  const memberProfiles = await getTripMemberProfiles({ supabase, tripId });
  const profileByUserId = new Map(
    memberProfiles.map((profile) => [
      profile.user_id,
      {
        user_name: String(profile.full_name || "").trim(),
        user_email: String(profile.email || "").trim().toLowerCase(),
      },
    ])
  );

  return (members || []).map((member) => ({
    ...member,
    ...(profileByUserId.get(member.user_id) || {
      user_name: "",
      user_email: "",
    }),
  }));
}

export async function getTripExpenses({ tripId, userId }) {
  const supabase = await getSupabaseServerClient();
  await assertTripMembership({ supabase, tripId, userId });

  const { data, error } = await supabase
    .from("expenses")
    .select("id, trip_id, paid_by, amount, title, created_at")
    .eq("trip_id", tripId)
    .order("created_at", { ascending: false });

  if (error) {
    throw createAppError(ERROR_CODES.UNKNOWN, error.message);
  }

  return (data || []).map((expense) => ({
    ...expense,
    amount: toNumeric(expense.amount),
  }));
}

export async function getTripExpenseSplits({ tripId, userId }) {
  const supabase = await getSupabaseServerClient();
  await assertTripMembership({ supabase, tripId, userId });

  const { data: expenseRows, error: expenseError } = await supabase
    .from("expenses")
    .select("id")
    .eq("trip_id", tripId);

  if (expenseError) {
    throw createAppError(ERROR_CODES.UNKNOWN, expenseError.message);
  }

  const expenseIds = (expenseRows || []).map((row) => row.id);

  if (expenseIds.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("expense_splits")
    .select("id, expense_id, user_id, share")
    .in("expense_id", expenseIds);

  if (error) {
    throw createAppError(ERROR_CODES.UNKNOWN, error.message);
  }

  return (data || []).map((split) => ({
    ...split,
    share: toNumeric(split.share),
  }));
}

export async function getTripOverviewData({ tripId, userId }) {
  const [trip, members, expenses] = await Promise.all([
    getTripByIdForUser({ tripId, userId }),
    getTripMembers({ tripId, userId }),
    getTripExpenses({ tripId, userId }),
  ]);

  return { trip, members, expenses };
}

export async function getTripFinancialData({ tripId, userId }) {
  const [trip, members, expenses, splits] = await Promise.all([
    getTripByIdForUser({ tripId, userId }),
    getTripMembers({ tripId, userId }),
    getTripExpenses({ tripId, userId }),
    getTripExpenseSplits({ tripId, userId }),
  ]);

  return { trip, members, expenses, splits };
}

export async function createExpenseForTrip({
  tripId,
  actorUserId,
  title,
  amount,
  paidBy,
  splits,
}) {
  const expenseTitle = normalizeText(title);
  const numericAmount = Number(amount);
  const safeSplits = Array.isArray(splits) ? splits : [];

  if (!expenseTitle) {
    throw createAppError(ERROR_CODES.EXPENSE_INVALID, "Expense title is required.");
  }

  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw createAppError(ERROR_CODES.EXPENSE_INVALID, "Amount must be greater than 0.");
  }

  if (!paidBy) {
    throw createAppError(
      ERROR_CODES.EXPENSE_INVALID,
      "Please choose who paid for this expense."
    );
  }

  if (safeSplits.length === 0) {
    throw createAppError(
      ERROR_CODES.EXPENSE_INVALID,
      "Select at least one member to split this expense."
    );
  }

  const supabase = await getSupabaseServerClient();
  await assertTripMembership({ supabase, tripId, userId: actorUserId });

  const { data: memberRows, error: memberError } = await supabase
    .from("trip_members")
    .select("user_id")
    .eq("trip_id", tripId);

  if (memberError) {
    throw createAppError(ERROR_CODES.UNKNOWN, memberError.message);
  }

  const allowedMemberIds = new Set((memberRows || []).map((row) => row.user_id));

  if (!allowedMemberIds.has(paidBy)) {
    throw createAppError(
      ERROR_CODES.TRIP_ACCESS_DENIED,
      "Payer must be a member of this trip."
    );
  }

  const invalidSplit = safeSplits.find((split) => !allowedMemberIds.has(split.userId));
  if (invalidSplit) {
    throw createAppError(
      ERROR_CODES.TRIP_ACCESS_DENIED,
      "All split members must belong to this trip."
    );
  }

  const totalSplit = safeSplits.reduce((sum, split) => sum + Number(split.share), 0);
  if (Math.abs(totalSplit - numericAmount) > 0.01) {
    throw createAppError(
      ERROR_CODES.EXPENSE_INVALID,
      "Split total must match the expense amount."
    );
  }

  const { data: expense, error: expenseError } = await supabase
    .from("expenses")
    .insert({
      trip_id: tripId,
      paid_by: paidBy,
      amount: toNumeric(numericAmount),
      title: expenseTitle,
    })
    .select("id")
    .single();

  if (expenseError) {
    throw createAppError(ERROR_CODES.UNKNOWN, expenseError.message);
  }

  const splitRows = safeSplits.map((split) => ({
    expense_id: expense.id,
    user_id: split.userId,
    share: toNumeric(split.share),
  }));

  const { error: splitError } = await supabase.from("expense_splits").insert(splitRows);

  if (splitError) {
    await supabase.from("expenses").delete().eq("id", expense.id);
    throw createAppError(ERROR_CODES.UNKNOWN, splitError.message);
  }
}

export async function addMemberToTripByEmail({ tripId, actorUserId, memberEmail }) {
  const nextMemberEmail = String(memberEmail || "").trim().toLowerCase();

  if (!nextMemberEmail) {
    throw createAppError(ERROR_CODES.INVALID_EMAIL, "Member email is required.");
  }

  const supabase = await getSupabaseServerClient();
  await assertTripMembership({ supabase, tripId, userId: actorUserId });

  const { data: trip, error: tripError } = await supabase
    .from("trips")
    .select("id, created_by")
    .eq("id", tripId)
    .maybeSingle();

  if (tripError) {
    throw createAppError(ERROR_CODES.UNKNOWN, tripError.message);
  }

  if (!trip) {
    throw createAppError(ERROR_CODES.TRIP_NOT_FOUND, "Trip not found.");
  }

  if (trip.created_by !== actorUserId) {
    throw createAppError(
      ERROR_CODES.TRIP_CREATOR_ONLY,
      "Only the trip creator can add members."
    );
  }

  const { data: resolvedUserId, error: lookupUserError } = await supabase.rpc(
    "get_user_id_by_email",
    {
      target_email: nextMemberEmail,
    }
  );

  if (lookupUserError) {
    if (lookupUserError.code === "PGRST202") {
      throw createAppError(
        ERROR_CODES.DB_FUNCTION_MISSING,
        "Missing DB function get_user_id_by_email(target_email). Run Supabase hotfix/schema SQL."
      );
    }

    throw createAppError(ERROR_CODES.UNKNOWN, lookupUserError.message);
  }

  if (!resolvedUserId) {
    throw createAppError(
      ERROR_CODES.USER_DOES_NOT_EXIST,
      "No account found with that email."
    );
  }

  const { error: addMemberError } = await supabase.from("trip_members").insert({
    trip_id: tripId,
    user_id: resolvedUserId,
  });

  if (addMemberError) {
    if (addMemberError.code === "23505") {
      throw createAppError(
        ERROR_CODES.MEMBER_ALREADY_EXISTS,
        "That user is already a member of this trip."
      );
    }

    if (addMemberError.code === "23503") {
      throw createAppError(
        ERROR_CODES.USER_DOES_NOT_EXIST,
        "No user exists with that email."
      );
    }

    throw createAppError(ERROR_CODES.UNKNOWN, addMemberError.message);
  }
}
