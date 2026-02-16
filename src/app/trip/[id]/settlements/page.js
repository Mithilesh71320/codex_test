import { requireAuthenticatedUser } from "@/lib/auth";
import { calculateSettlements, calculateTripBalances } from "@/lib/calculations";
import { getTripFinancialData } from "@/lib/queries";
import QueryToast from "@/components/ui/QueryToast";
import EmptyState from "@/components/ui/EmptyState";
import SettlementList from "@/components/trip/SettlementList";
import TripHeader from "@/components/trip/TripHeader";

export default async function SettlementsPage({ params }) {
  const user = await requireAuthenticatedUser();
  const { id: tripId } = await params;
  const { trip, members, expenses, splits } = await getTripFinancialData({
    tripId,
    userId: user.id,
  });
  const balances = calculateTripBalances({ members, expenses, splits });
  const settlements = calculateSettlements(balances);

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6 sm:py-10">
      <QueryToast />
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <TripHeader trip={trip} />
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">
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
            <SettlementList settlements={settlements} currentUserId={user.id} />
          )}
        </section>
      </div>
    </main>
  );
}
