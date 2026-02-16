"use client";

import { useTripRealtime } from "@/hooks/useTripRealtime";

export default function TripRealtimeSync({ tripId }) {
  useTripRealtime(tripId);
  return null;
}
