export default function AddExpenseLoading() {
  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-6 w-56 rounded bg-slate-200" />
          <div className="mt-4 h-9 w-full rounded bg-slate-200" />
        </div>
        <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-10 rounded bg-slate-200" />
          <div className="mt-3 h-10 rounded bg-slate-200" />
          <div className="mt-3 h-10 rounded bg-slate-200" />
          <div className="mt-3 h-28 rounded bg-slate-200" />
        </div>
      </div>
    </main>
  );
}
