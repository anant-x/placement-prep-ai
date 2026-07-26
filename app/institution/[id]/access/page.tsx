import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { InstitutionAccessForm } from "@/components/InstitutionAccessForm";
import { getInstitutionSession } from "@/lib/auth";
import { readInstitution } from "@/lib/institutionRepository";

export const metadata: Metadata = { title: "Institution Dashboard Access", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function InstitutionAccessPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ next?: string | string[] }> }) {
  const { id } = await params;
  const [institution, session, query] = await Promise.all([readInstitution(id), getInstitutionSession(), searchParams]);
  if (!institution) notFound();
  if (session?.institutionId === id) redirect(`/institution/${id}/dashboard`);
  const requested = Array.isArray(query.next) ? query.next[0] : query.next;
  const next = requested?.startsWith(`/institution/${id}/`) && !requested.startsWith("//") ? requested : `/institution/${id}/dashboard`;

  return <main className="grid min-h-screen place-items-center bg-slate-50 px-4 py-10"><div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-soft sm:p-8"><Link href="/" className="flex items-center gap-2.5"><BrandMark /><span className="text-lg font-black">PrepSetu</span></Link><p className="mt-8 text-sm font-black uppercase text-emerald-700">Placement team access</p><h1 className="mt-2 text-3xl font-black">{institution.name}</h1><p className="mt-3 text-sm leading-7 text-slate-600">Enter the access code issued when this institution pilot was approved. The dashboard session stays active for eight hours.</p><InstitutionAccessForm institutionId={id} next={next} /></div></main>;
}
