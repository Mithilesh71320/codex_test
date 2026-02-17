import { requireAuthenticatedUser } from "@/lib/auth";
import { calculateSettlements, calculateTripBalances } from "@/lib/calculations";
import { getTripFinancialData } from "@/lib/queries";
import QueryToast from "@/components/ui/QueryToast";
import EmptyState from "@/components/ui/EmptyState";
import SettlementList from "@/components/trip/SettlementList";
import TripHeader from "@/components/trip/TripHeader";
import { buildMemberDirectory } from "@/lib/calculations";

export default async function SettlementsPage({ params }) {
  const user = await requireAuthenticatedUser();
  const { id: tripId } = await params;
  const { trip, members, expenses, splits } = await getTripFinancialData({
    tripId,
    userId: user.id,
  });
  const balances = calculateTripBalances({ members, expenses, splits });
  const settlements = calculateSettlements(balances);
  const memberDirectory = buildMemberDirectory(members);

  return (
    <main className="app-shell app-block">
      <QueryToast />
      <div className="app-container max-w-6xl space-y-7">
        <TripHeader trip={trip} />
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-900">
            Minimal settlement plan
          </h2>
          {expenses.length === 0 ? (
            <EmptyState
              title="No settlement needed yet"
              description="Add expenses first to generate a payment plan."
            />
          ) : settlements.length === 0 ? (
            <EmptyState
              title="All settled up"
              description="Current balances are already zero for all members."
            />
          ) : (
            <SettlementList
              settlements={settlements}
              currentUserId={user.id}
              memberDirectory={memberDirectory}
            />
          )}
        </section>
      </div>
    </main>
  );
}
