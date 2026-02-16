import { requireAuthenticatedUser } from "@/lib/auth";
import { getTripByIdForUser, getTripMembers } from "@/lib/queries";
import QueryToast from "@/components/ui/QueryToast";
import TripHeader from "@/components/trip/TripHeader";
import AddExpenseForm from "@/components/trip/AddExpenseForm";
import { addExpenseAction } from "@/app/trip/[id]/add-expense/actions";

export default async function AddExpensePage({ params }) {
  const user = await requireAuthenticatedUser();
  const { id: tripId } = await params;
  const [trip, members] = await Promise.all([
    getTripByIdForUser({ tripId, userId: user.id }),
    getTripMembers({ tripId, userId: user.id }),
  ]);

  const boundAddExpenseAction = addExpenseAction.bind(null, tripId);

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6 sm:py-10">
      <QueryToast />
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <TripHeader trip={trip} />
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">Add shared expense</h2>
          <AddExpenseForm
            members={members}
            currentUserId={user.id}
            addExpenseAction={boundAddExpenseAction}
          />
        </section>
      </div>
    </main>
  );
}
