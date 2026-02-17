import { requireAuthenticatedUser } from "@/lib/auth";
import { getTripByIdForUser, getTripMembers } from "@/lib/queries";
import QueryToast from "@/components/ui/QueryToast";
import TripHeader from "@/components/trip/TripHeader";
import AddExpenseForm from "@/components/trip/AddExpenseForm";
import { addExpenseAction } from "@/app/trip/[id]/add-expense/actions";
import { buildMemberDirectory } from "@/lib/calculations";

export default async function AddExpensePage({ params }) {
  const user = await requireAuthenticatedUser();
  const { id: tripId } = await params;
  const [trip, members] = await Promise.all([
    getTripByIdForUser({ tripId, userId: user.id }),
    getTripMembers({ tripId, userId: user.id }),
  ]);

  const boundAddExpenseAction = addExpenseAction.bind(null, tripId);
  const memberDirectory = buildMemberDirectory(members);

  return (
    <main className="app-shell app-block">
      <QueryToast />
      <div className="app-container max-w-6xl space-y-7">
        <TripHeader trip={trip} />
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-900">Add shared expense</h2>
          <AddExpenseForm
            members={members}
            currentUserId={user.id}
            memberDirectory={memberDirectory}
            addExpenseAction={boundAddExpenseAction}
          />
        </section>
      </div>
    </main>
  );
}
