import { Landmark } from "lucide-react";
import TripNav from "@/components/trip/TripNav";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function TripHeader({ trip }) {
  return (
    <Card className="border-border/60 shadow-md">
      <CardHeader className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-2">
            <Badge variant="secondary">Trip Workspace</Badge>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Landmark className="text-muted-foreground size-5" />
              {trip.name}
            </CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <TripNav tripId={trip.id} />
      </CardContent>
    </Card>
  );
}
