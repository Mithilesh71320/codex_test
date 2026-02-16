import { requireAuthenticatedUser } from "@/lib/auth";
import { getTripOverviewData } from "@/lib/queries";
import QueryToast from "@/components/ui/QueryToast";
import TripHeader from "@/components/trip/TripHeader";
import TripMembersSidebar from "@/components/trip/TripMembersSidebar";
import ExpenseList from "@/components/trip/ExpenseList";
import TripRealtimeSync from "@/components/trip/TripRealtimeSync";
import { addMemberAction } from "@/app/trip/[id]/actions";
import { FadeIn } from "@/components/ui/motion";

export default async function TripOverviewPage({ params }) {
  const user = await requireAuthenticatedUser();
  const { id: tripId } = await params;
  const data = await getTripOverviewData({ tripId, userId: user.id });
  const boundAddMemberAction = addMemberAction.bind(null, tripId);
  const canManageMembers = data.trip.created_by === user.id;

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6 sm:py-10">
      <QueryToast />
      <TripRealtimeSync tripId={tripId} />
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <FadeIn>
          <TripHeader trip={data.trip} />
        </FadeIn>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
          <FadeIn delay={0.06}>
            <section className="space-y-3">
              <h2 className="text-lg font-semibold text-slate-900">Recent expenses</h2>
              <ExpenseList expenses={data.expenses} currentUserId={user.id} />
            </section>
          </FadeIn>
          <FadeIn delay={0.12}>
            <TripMembersSidebar
              members={data.members}
              currentUserId={user.id}
              canManageMembers={canManageMembers}
              addMemberAction={boundAddMemberAction}
            />
          </FadeIn>
        </div>
      </div>
    </main>
  );
}
