import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { StudentDashboard } from "@/components/StudentDashboard";
import { getStudentSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Student Practice Hub",
  description:
    "Your private PrepSetu workspace for daily placement practice and readiness reports.",
  robots: {
    index: false,
    follow: false,
    noarchive: true
  }
};

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  const session = await getStudentSession();
  if (!session) {
    redirect("/sign-in?next=%2Fstudent-dashboard");
  }

  return <StudentDashboard studentId={session.userId} studentName={session.name} />;
}
