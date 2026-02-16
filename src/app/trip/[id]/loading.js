import LoadingCard from "@/components/ui/LoadingCard";

export default function TripLoading() {
  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-6 w-56 rounded bg-slate-200" />
          <div className="mt-4 h-9 w-full rounded bg-slate-200" />
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
          <div className="space-y-3">
            <LoadingCard />
            <LoadingCard />
            <LoadingCard />
          </div>
          <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="h-5 w-24 rounded bg-slate-200" />
            <div className="mt-3 h-8 rounded bg-slate-200" />
            <div className="mt-2 h-8 rounded bg-slate-200" />
            <div className="mt-2 h-8 rounded bg-slate-200" />
          </div>
        </div>
      </div>
    </main>
  );
}
