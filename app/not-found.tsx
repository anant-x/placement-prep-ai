import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-[65vh] place-items-center px-4 py-16">
      <div className="max-w-lg text-center">
        <p className="text-sm font-black uppercase text-emerald-700">404 · Page not found</p>
        <h1 className="mt-3 text-4xl font-black text-slate-950">This preparation path does not exist.</h1>
        <p className="mt-4 leading-7 text-slate-600">
          Return to PrepSetu or start a mock interview from the setup page.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-black text-slate-800">
            Go home
          </Link>
          <Link href="/interview/setup" className="rounded-lg bg-slate-950 px-5 py-3 text-sm font-black text-white">
            Start interview
          </Link>
        </div>
      </div>
    </main>
  );
}
