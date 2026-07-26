import { redirect } from "next/navigation";

export default function MockInterviewRedirectPage() {
  redirect("/interview/setup");
}
