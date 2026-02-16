import { getSupabaseServerClient } from "@/lib/supabaseServer";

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
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("You do not have access to this trip.");
  }
}

export async function createTripForUser({ tripName, userId }) {
  const name = normalizeText(tripName);

  if (!name) {
    throw new Error("Trip name is required.");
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
    throw new Error(tripError.message);
  }

  const { error: memberError } = await supabase.from("trip_members").insert({
    trip_id: trip.id,
    user_id: userId,
  });

  if (memberError) {
    await supabase.from("trips").delete().eq("id", trip.id);
    throw new Error(memberError.message);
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
    throw new Error(error.message);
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
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("Trip not found.");
  }

  return data;
}

export async function getTripMembers({ tripId, userId }) {
  const supabase = await getSupabaseServerClient();
  await assertTripMembership({ supabase, tripId, userId });

  const { data, error } = await supabase
    .from("trip_members")
    .select("id, trip_id, user_id, joined_at")
    .eq("trip_id", tripId)
    .order("joined_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data || [];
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
    throw new Error(error.message);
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
    throw new Error(expenseError.message);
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
    throw new Error(error.message);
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
    throw new Error("Expense title is required.");
  }

  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new Error("Amount must be greater than 0.");
  }

  if (!paidBy) {
    throw new Error("Please choose who paid for this expense.");
  }

  if (safeSplits.length === 0) {
    throw new Error("Select at least one member to split this expense.");
  }

  const supabase = await getSupabaseServerClient();
  await assertTripMembership({ supabase, tripId, userId: actorUserId });

  const { data: memberRows, error: memberError } = await supabase
    .from("trip_members")
    .select("user_id")
    .eq("trip_id", tripId);

  if (memberError) {
    throw new Error(memberError.message);
  }

  const allowedMemberIds = new Set((memberRows || []).map((row) => row.user_id));

  if (!allowedMemberIds.has(paidBy)) {
    throw new Error("Payer must be a member of this trip.");
  }

  const invalidSplit = safeSplits.find((split) => !allowedMemberIds.has(split.userId));
  if (invalidSplit) {
    throw new Error("All split members must belong to this trip.");
  }

  const totalSplit = safeSplits.reduce((sum, split) => sum + Number(split.share), 0);
  if (Math.abs(totalSplit - numericAmount) > 0.01) {
    throw new Error("Split total must match the expense amount.");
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
    throw new Error(expenseError.message);
  }

  const splitRows = safeSplits.map((split) => ({
    expense_id: expense.id,
    user_id: split.userId,
    share: toNumeric(split.share),
  }));

  const { error: splitError } = await supabase.from("expense_splits").insert(splitRows);

  if (splitError) {
    await supabase.from("expenses").delete().eq("id", expense.id);
    throw new Error(splitError.message);
  }
}

export async function addMemberToTripByEmail({ tripId, actorUserId, memberEmail }) {
  const nextMemberEmail = String(memberEmail || "").trim().toLowerCase();

  if (!nextMemberEmail) {
    throw new Error("Member email is required.");
  }

  const supabase = await getSupabaseServerClient();
  await assertTripMembership({ supabase, tripId, userId: actorUserId });

  const { data: trip, error: tripError } = await supabase
    .from("trips")
    .select("id, created_by")
    .eq("id", tripId)
    .maybeSingle();

  if (tripError) {
    throw new Error(tripError.message);
  }

  if (!trip) {
    throw new Error("Trip not found.");
  }

  if (trip.created_by !== actorUserId) {
    throw new Error("Only the trip creator can add members.");
  }

  const { data: resolvedUserId, error: lookupUserError } = await supabase.rpc(
    "get_user_id_by_email",
    {
      target_email: nextMemberEmail,
    }
  );

  if (lookupUserError) {
    throw new Error(lookupUserError.message);
  }

  if (!resolvedUserId) {
    throw new Error("No account found with that email.");
  }

  const { error: addMemberError } = await supabase.from("trip_members").insert({
    trip_id: tripId,
    user_id: resolvedUserId,
  });

  if (addMemberError) {
    if (addMemberError.code === "23505") {
      throw new Error("That user is already a member of this trip.");
    }

    if (addMemberError.code === "23503") {
      throw new Error("No user exists with that ID.");
    }

    throw new Error(addMemberError.message);
  }
}
