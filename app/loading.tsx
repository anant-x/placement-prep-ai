export default function Loading() {
  return (
    <main className="grid min-h-[60vh] place-items-center px-4" aria-busy="true" aria-live="polite">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-emerald-600" aria-hidden="true" />
        <p className="mt-4 font-bold text-slate-700">Loading PrepSetu…</p>
      </div>
    </main>
  );
}
