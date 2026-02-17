import { requireAuthenticatedUser } from "@/lib/auth";
import { calculateTripBalances } from "@/lib/calculations";
import { getTripFinancialData } from "@/lib/queries";
import QueryToast from "@/components/ui/QueryToast";
import TripHeader from "@/components/trip/TripHeader";
import BalanceList from "@/components/trip/BalanceList";
import EmptyState from "@/components/ui/EmptyState";
import { buildMemberDirectory } from "@/lib/calculations";

export default async function BalancesPage({ params }) {
  const user = await requireAuthenticatedUser();
  const { id: tripId } = await params;
  const { trip, members, expenses, splits } = await getTripFinancialData({
    tripId,
    userId: user.id,
  });
  const balances = calculateTripBalances({ members, expenses, splits });
  const memberDirectory = buildMemberDirectory(members);

  return (
    <main className="app-shell app-block">
      <QueryToast />
      <div className="app-container max-w-6xl space-y-7">
        <TripHeader trip={trip} />
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-900">Balances</h2>
          {expenses.length === 0 ? (
            <EmptyState
              title="No balances yet"
              description="Add expenses to calculate what each member owes or gets back."
            />
          ) : (
            <BalanceList
              balances={balances}
              currentUserId={user.id}
              memberDirectory={memberDirectory}
            />
          )}
        </section>
      </div>
    </main>
  );
}
