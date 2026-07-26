import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Clock3 } from "lucide-react";
import { getInstitutionSession } from "@/lib/auth";
import { readInstitutionStudentReport } from "@/lib/institutionRepository";

export const metadata: Metadata = { title: "Institution Student Report", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function InstitutionStudentPage({ params }: { params: Promise<{ id: string; userId: string }> }) {
  const { id, userId } = await params;
  const session = await getInstitutionSession();
  if (session?.institutionId !== id) redirect(`/institution/${id}/access`);
  const data = await readInstitutionStudentReport(id, userId);
  if (!data) notFound();
  const { student, sessions } = data;

  return <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8"><div className="mx-auto max-w-5xl"><Link href={`/institution/${id}/dashboard`} className="inline-flex items-center gap-2 text-sm font-black text-emerald-800"><ArrowLeft size={17} /> Batch dashboard</Link><header className="mt-5 rounded-lg bg-slate-950 p-6 text-white"><p className="text-sm font-black uppercase text-teal-100">Student readiness report</p><h1 className="mt-2 text-3xl font-black">{student.name}</h1><p className="mt-2 text-sm text-white/65">{student.email}</p><div className="mt-6 grid gap-3 sm:grid-cols-3"><ReportMetric label="Latest readiness" value={student.latestScore === null ? "Not assessed" : `${student.latestScore}/100`} /><ReportMetric label="Completed mocks" value={`${student.mockCount}`} /><ReportMetric label="Latest mock" value={student.latestMockAt ? new Date(student.latestMockAt).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "Not assessed"} /></div></header>
    <section className="mt-6 rounded-lg border border-slate-200 bg-white p-5 shadow-soft"><h2 className="text-2xl font-black">Latest category scores</h2><div className="mt-5 grid gap-4 sm:grid-cols-2">{Object.entries(student.categoryScores).map(([category, score]) => <div key={category}><div className="flex justify-between text-sm"><span className="font-black text-slate-800">{category}</span><span className="font-black">{score}%</span></div><div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-600" style={{ width: `${score}%` }} /></div></div>)}{Object.keys(student.categoryScores).length === 0 ? <p className="text-sm text-slate-600">No category scores are available yet.</p> : null}</div></section>
    <section className="mt-6"><h2 className="text-2xl font-black">Mock history</h2><div className="mt-4 grid gap-4">{sessions.map((mock) => <article key={mock.id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft"><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-sm font-black uppercase text-emerald-700">{mock.interviewRound?.replace(/-/g, " ") || mock.track.replace(/-/g, " ")}</p><h3 className="mt-1 text-xl font-black">{Math.round(mock.averageScore * 20)}/100</h3></div><p className="flex items-center gap-2 text-sm text-slate-500"><Clock3 size={16} /> {new Date(mock.timestamp).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p></div><div className="mt-5 grid gap-3">{mock.questionsAsked.map((question, index) => <details key={`${mock.id}-${question.id}`} className="rounded-lg border border-slate-200 p-4"><summary className="cursor-pointer font-black text-slate-900">{index + 1}. {question.topic} · {question.score}/5</summary><p className="mt-3 text-sm leading-7 text-slate-700">{question.text}</p>{question.answer ? <div className="mt-3 rounded-lg bg-slate-50 p-3"><p className="text-xs font-black uppercase text-slate-500">Student answer</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{question.answer}</p></div> : null}</details>)}</div></article>)}{sessions.length === 0 ? <p className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-600">No completed mocks yet.</p> : null}</div></section>
  </div></main>;
}

function ReportMetric({ label, value }: { label: string; value: string }) { return <div className="rounded-lg bg-white/10 p-4"><p className="text-xs font-black uppercase text-white/55">{label}</p><p className={`mt-2 font-black ${value.length > 10 ? "text-lg" : "text-2xl"}`}>{value}</p></div>; }
