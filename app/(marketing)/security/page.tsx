import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Security & Data Processing",
  description: "PrepSetu security controls, data flow and responsible disclosure information."
};

export default function SecurityPage() {
  return (
    <LegalPage title="Security & Data Processing" updated="July 2026">
      <section>
        <h2>Security baseline</h2>
        <ul>
          <li>Passwords are salted and hashed with scrypt; plaintext passwords are not stored.</li>
          <li>Login sessions use signed, HTTP-only, secure cookies with expiry checks.</li>
          <li>Authenticated routes verify the signed session on the server.</li>
          <li>State-changing account, support and payment requests validate their origin and content type.</li>
          <li>Security headers restrict framing, content types, referrers, device permissions and script sources.</li>
        </ul>
      </section>

      <section>
        <h2>Data flow</h2>
        <p>
          Account, dashboard, entitlement and interview-history records are stored in
          managed Postgres. Interview text may be sent to the configured AI provider
          to generate questions and feedback. Payment details are collected by Stripe
          or Razorpay; PrepSetu stores provider references and plan access, not card numbers.
        </p>
      </section>

      <section>
        <h2>Subprocessors</h2>
        <ul>
          <li>Vercel: web hosting and serverless execution</li>
          <li>Neon: managed Postgres storage</li>
          <li>Anthropic or Vercel AI Gateway providers: interview generation when configured</li>
          <li>Stripe or Razorpay: checkout and payment confirmation</li>
        </ul>
      </section>

      <section>
        <h2>Current boundaries</h2>
        <p>
          PrepSetu does not claim SOC 2, ISO 27001 or independent penetration-test
          certification. Browser voice input currently produces editable text; no
          playable audio recording is uploaded or retained by PrepSetu.
        </p>
      </section>

      <section>
        <h2>Report a security issue</h2>
        <p>
          Use the <Link href="/contact?topic=product">support form</Link>, avoid
          including exploit payloads or another student&apos;s personal data, and keep
          the generated ticket reference for follow-up.
        </p>
      </section>
    </LegalPage>
  );
}
