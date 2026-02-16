import { requireAuthenticatedUser } from "@/lib/auth";
import { getTripsForUser } from "@/lib/queries";
import DashboardView from "@/components/dashboard/DashboardView";

export default async function DashboardPage() {
  const user = await requireAuthenticatedUser();
  const trips = await getTripsForUser({ userId: user.id });

  return <DashboardView userEmail={user.email} trips={trips} />;
}
