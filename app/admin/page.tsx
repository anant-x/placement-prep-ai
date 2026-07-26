import { readSessionLogs } from "@/lib/sessionLog";
import { redirect } from "next/navigation";
import { hasAdminSession } from "@/lib/auth";
import { AdminLogoutButton } from "@/components/AdminLogoutButton";
import { PilotApprovalButton } from "@/components/PilotApprovalButton";
import { readSupportTickets } from "@/lib/supportRepository";
import { readInstitutions, readPilotRequests } from "@/lib/institutionRepository";
import Link from "next/link";
import {
  BRANCH_LABELS,
  COMPANY_TYPE_LABELS,
  DIFFICULTY_LABELS,
  INTERVIEW_LEVEL_LABELS,
  INTERVIEW_ROUND_LABELS,
  TARGET_ROLE_LABELS,
  TRACK_LABELS
} from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await hasAdminSession())) {
    redirect("/admin/login");
  }

  const [sessions, tickets, pilots, institutions] = await Promise.all([
    readSessionLogs(),
    readSupportTickets(),
    readPilotRequests(),
    readInstitutions()
  ]);

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-6xl">
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">
              Admin
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-normal text-slate-950">
              Recent sessions
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Protected validation log for question quality and scoring consistency.
            </p>
          </div>
          <AdminLogoutButton />
        </header>

        <section className="mb-8 overflow-hidden rounded-lg border border-emerald-200 bg-white shadow-soft">
          <div className="border-b border-slate-200 p-5"><h2 className="text-2xl font-black text-slate-950">College pilot queue</h2><p className="mt-1 text-sm text-slate-600">Approve a request to create an institution, its one-time access code and the onboarding workspace.</p></div>
          {pilots.length === 0 ? <p className="p-6 text-sm text-slate-600">No pilot requests yet.</p> : <div className="grid gap-4 p-4 sm:p-5">{pilots.map((pilot) => <article key={pilot.id} className="rounded-lg border border-slate-200 p-4"><div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between"><div><div className="flex flex-wrap items-center gap-2"><h3 className="text-lg font-black text-slate-950">{pilot.collegeName}</h3><span className={`rounded-full px-2 py-1 text-xs font-black ${pilot.status === "pending" ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800"}`}>{pilot.status}</span></div><p className="mt-2 text-sm text-slate-700">{pilot.contactName}, {pilot.designation} · {pilot.batchSize} students</p><p className="mt-1 text-sm text-slate-600">{pilot.email} · {pilot.phone}</p><p className="mt-1 text-xs text-slate-500">{pilot.reference} · {new Date(pilot.createdAt).toLocaleString("en-IN")}</p></div>{pilot.status === "pending" ? <PilotApprovalButton pilotId={pilot.id} /> : pilot.institutionId ? <Link href={`/admin/institutions/${pilot.institutionId}`} className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 px-4 text-sm font-black">Open institution</Link> : null}</div></article>)}</div>}
        </section>

        {institutions.length ? <section className="mb-8 rounded-lg border border-slate-200 bg-white p-5 shadow-soft"><h2 className="text-xl font-black">Institutions</h2><div className="mt-4 flex flex-wrap gap-2">{institutions.map((institution) => <Link key={institution.id} href={`/admin/institutions/${institution.id}`} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-black text-slate-800 hover:border-emerald-400">{institution.name}</Link>)}</div></section> : null}

        <section className="overflow-hidden rounded-lg border border-white/70 bg-white/90 shadow-soft backdrop-blur">
          {sessions.length === 0 ? (
            <div className="p-6 text-sm text-slate-600">
              No completed sessions logged yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse text-left text-sm">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Timestamp</th>
                    <th className="px-4 py-3 font-semibold">Setup</th>
                    <th className="px-4 py-3 font-semibold">Focus</th>
                    <th className="px-4 py-3 font-semibold">Questions</th>
                    <th className="px-4 py-3 font-semibold">Average</th>
                    <th className="px-4 py-3 font-semibold">Asked</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {sessions.slice(0, 50).map((session) => (
                    <tr key={session.id} className="align-top">
                      <td className="px-4 py-3 text-slate-700">
                        {new Date(session.timestamp).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short"
                        })}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        <span className="block font-semibold text-slate-950">
                          {session.targetRole
                            ? TARGET_ROLE_LABELS[session.targetRole]
                            : TRACK_LABELS[session.track]}
                        </span>
                        <span className="block">
                          {session.branch ? BRANCH_LABELS[session.branch] : "Legacy setup"}
                        </span>
                        <span className="block">
                          {session.interviewRound
                            ? INTERVIEW_ROUND_LABELS[session.interviewRound]
                            : DIFFICULTY_LABELS[session.difficulty]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        <span className="block">
                          {session.companyType
                            ? COMPANY_TYPE_LABELS[session.companyType]
                            : DIFFICULTY_LABELS[session.difficulty]}
                        </span>
                        <span className="block">
                          {session.difficultyLevel
                            ? INTERVIEW_LEVEL_LABELS[session.difficultyLevel]
                            : "Not captured"}
                        </span>
                        {session.focusTopics?.length ? (
                          <span className="block text-slate-500">
                            {session.focusTopics.join(", ")}
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {session.questionCount}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-950">
                        {session.averageScore.toFixed(1)}/5
                      </td>
                      <td className="px-4 py-3">
                        <ul className="space-y-2 text-slate-700">
                          {session.questionsAsked.map((question, index) => (
                            <li key={`${session.id}-${question.id}`}>
                              <span className="font-semibold text-slate-950">
                                {index + 1}. {question.topic}:
                              </span>{" "}
                              {question.score}/5
                              {question.skipped ? " skipped" : ""}
                            </li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="mt-8 overflow-hidden rounded-lg border border-white/70 bg-white/90 shadow-soft backdrop-blur">
          <div className="border-b border-slate-200 p-5">
            <h2 className="text-2xl font-black text-slate-950">Support queue</h2>
            <p className="mt-1 text-sm text-slate-600">Latest product, account, billing, college and privacy requests.</p>
          </div>
          {tickets.length === 0 ? <p className="p-6 text-sm text-slate-600">No support requests yet.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-slate-100 text-slate-600"><tr><th className="px-4 py-3">Reference</th><th className="px-4 py-3">Received</th><th className="px-4 py-3">Topic</th><th className="px-4 py-3">Student</th><th className="px-4 py-3">Request</th><th className="px-4 py-3">Status</th></tr></thead>
                <tbody className="divide-y divide-slate-200">
                  {tickets.map((ticket) => <tr key={ticket.reference} className="align-top"><td className="px-4 py-3 font-black text-slate-950">{ticket.reference}</td><td className="px-4 py-3 text-slate-600">{new Date(ticket.createdAt).toLocaleString("en-IN")}</td><td className="px-4 py-3 font-bold capitalize text-emerald-700">{ticket.category.replace("-", " ")}</td><td className="px-4 py-3 text-slate-700">{ticket.email}</td><td className="max-w-md px-4 py-3"><p className="font-black text-slate-950">{ticket.subject}</p><p className="mt-1 whitespace-pre-wrap leading-6 text-slate-600">{ticket.message}</p></td><td className="px-4 py-3 font-bold capitalize text-slate-700">{ticket.status}</td></tr>)}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
