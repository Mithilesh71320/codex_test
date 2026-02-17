function toCents(value) {
  return Math.round(Number(value || 0) * 100);
}

function fromCents(value) {
  return Number((value / 100).toFixed(2));
}

function toTwoDecimals(value) {
  return Number(Number(value || 0).toFixed(2));
}

export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

function getDirectoryMember(memberDirectory, userId) {
  if (!memberDirectory || typeof memberDirectory !== "object") {
    return null;
  }

  return memberDirectory[userId] || null;
}

export function buildMemberDirectory(members) {
  const directory = {};

  (members || []).forEach((member) => {
    directory[member.user_id] = {
      name: String(member.user_name || "").trim(),
      email: String(member.user_email || "").trim().toLowerCase(),
    };
  });

  return directory;
}

export function getMemberLabel(userId, currentUserId, memberDirectory = {}) {
  const profile = getDirectoryMember(memberDirectory, userId);

  if (userId === currentUserId) {
    return "You";
  }

  if (profile?.name) {
    return profile.name;
  }

  if (profile?.email) {
    return profile.email;
  }

  return "Member";
}

export function getMemberSecondaryLabel(userId, currentUserId, memberDirectory = {}) {
  const profile = getDirectoryMember(memberDirectory, userId);

  if (!profile) {
    return "";
  }

  if (userId === currentUserId) {
    if (profile.name && profile.email) {
      return `${profile.name} • ${profile.email}`;
    }

    return profile.email || profile.name || "";
  }

  if (profile.name && profile.email) {
    return profile.email;
  }

  return "";
}

export function calculateEqualSplit(amount, userIds) {
  const uniqueUserIds = [...new Set(userIds)];
  const amountInCents = toCents(amount);

  if (uniqueUserIds.length === 0 || amountInCents <= 0) {
    return [];
  }

  const baseShareInCents = Math.floor(amountInCents / uniqueUserIds.length);
  let remainderInCents = amountInCents % uniqueUserIds.length;

  return uniqueUserIds.map((userId) => {
    const extra = remainderInCents > 0 ? 1 : 0;
    remainderInCents -= extra;

    return {
      userId,
      share: fromCents(baseShareInCents + extra),
    };
  });
}

export function calculateTripBalances({ members, expenses, splits }) {
  const memberIds = members.map((member) => member.user_id);
  const paidByMember = new Map(memberIds.map((id) => [id, 0]));
  const shareByMember = new Map(memberIds.map((id) => [id, 0]));

  expenses.forEach((expense) => {
    const previousPaid = paidByMember.get(expense.paid_by) || 0;
    paidByMember.set(expense.paid_by, previousPaid + Number(expense.amount));
  });

  splits.forEach((split) => {
    const previousShare = shareByMember.get(split.user_id) || 0;
    shareByMember.set(split.user_id, previousShare + Number(split.share));
  });

  return memberIds.map((userId) => {
    const paid = toTwoDecimals(paidByMember.get(userId) || 0);
    const share = toTwoDecimals(shareByMember.get(userId) || 0);
    const net = toTwoDecimals(paid - share);

    return {
      userId,
      paid,
      share,
      net,
    };
  });
}

export function calculateSettlements(balanceRows) {
  const creditors = [];
  const debtors = [];

  balanceRows.forEach((row) => {
    const cents = toCents(row.net);

    if (cents > 0) {
      creditors.push({ userId: row.userId, amountInCents: cents });
    } else if (cents < 0) {
      debtors.push({ userId: row.userId, amountInCents: Math.abs(cents) });
    }
  });

  creditors.sort((a, b) => b.amountInCents - a.amountInCents);
  debtors.sort((a, b) => b.amountInCents - a.amountInCents);

  const settlements = [];
  let debtorIndex = 0;
  let creditorIndex = 0;

  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];
    const settledAmount = Math.min(debtor.amountInCents, creditor.amountInCents);

    settlements.push({
      from: debtor.userId,
      to: creditor.userId,
      amount: fromCents(settledAmount),
    });

    debtor.amountInCents -= settledAmount;
    creditor.amountInCents -= settledAmount;

    if (debtor.amountInCents === 0) {
      debtorIndex += 1;
    }

    if (creditor.amountInCents === 0) {
      creditorIndex += 1;
    }
  }

  return settlements;
}
