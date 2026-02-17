import Link from "next/link";
import { LogOut, MapPinned } from "lucide-react";
import QueryToast from "@/components/ui/QueryToast";
import EmptyState from "@/components/ui/EmptyState";
import CreateTripModal from "@/components/dashboard/CreateTripModal";
import { logoutAction } from "@/app/login/actions";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FadeIn, HoverLift } from "@/components/ui/motion";

function TripCard({ trip }) {
  const createdAt = new Date(trip.created_at).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <Link href={`/trip/${trip.id}`}>
      <Card className="h-full border-border/60 transition hover:-translate-y-0.5 hover:shadow-md">
        <CardHeader className="gap-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">{trip.name}</CardTitle>
            <MapPinned className="text-muted-foreground size-4" />
          </div>
          <CardDescription>Created {createdAt}</CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
}

export default function DashboardView({ userEmail, trips }) {
  return (
    <main className="app-shell app-block">
      <QueryToast />
      <div className="app-container space-y-7">
        <FadeIn>
          <Card className="rounded-3xl border-[#dfe3e8] bg-white/90 shadow-lg">
            <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {userEmail?.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <CardDescription>Signed in as</CardDescription>
                  <CardTitle className="text-xl">{userEmail}</CardTitle>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <CreateTripModal />
                <form action={logoutAction}>
                  <Button variant="outline" type="submit">
                    <LogOut className="size-4" />
                    Log out
                  </Button>
                </form>
              </div>
            </CardHeader>
          </Card>
        </FadeIn>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Your trips</h2>
            <Badge variant="secondary">{trips.length} total</Badge>
          </div>

          {trips.length === 0 ? (
            <EmptyState
              title="No trips yet"
              description="Create your first trip to start splitting expenses with your group."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {trips.map((trip) => (
                <HoverLift key={trip.id}>
                  <TripCard trip={trip} />
                </HoverLift>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
