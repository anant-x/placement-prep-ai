import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ExternalLink, Users } from "lucide-react";
import { InstitutionCsvOnboarding } from "@/components/InstitutionCsvOnboarding";
import { hasAdminSession } from "@/lib/auth";
import { readInstitutionAdminSummary } from "@/lib/institutionRepository";

export const dynamic = "force-dynamic";

export default async function AdminInstitutionPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await hasAdminSession())) redirect("/admin/login");
  const { id } = await params;
  const data = await readInstitutionAdminSummary(id);
  if (!data) notFound();
  const { institution, aggregate } = data;

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/admin" className="inline-flex items-center gap-2 text-sm font-black text-emerald-800"><ArrowLeft size={17} /> Admin queue</Link>
        <header className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-sm font-black uppercase text-emerald-700">Institution admin</p><h1 className="mt-2 text-3xl font-black text-slate-950">{institution.name}</h1><p className="mt-2 text-sm text-slate-600">{aggregate.onboardedCount} joined, {aggregate.invitedCount} invited, limit {institution.annualStudentLimit}</p></div>
          <Link href={`/institution/${institution.id}/access`} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-black">Access page <ExternalLink size={16} /></Link>
        </header>
        <section className="mt-8 rounded-lg border border-slate-200 bg-white p-5 shadow-soft sm:p-7">
          <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-50 text-emerald-700"><Users size={20} /></span><div><h2 className="text-2xl font-black">Bulk student onboarding</h2><p className="mt-1 text-sm text-slate-600">Use an email column or a one-email-per-line CSV. Existing joined students are preserved.</p></div></div>
          <div className="mt-6"><InstitutionCsvOnboarding institutionId={institution.id} /></div>
        </section>
      </div>
    </main>
  );
}
