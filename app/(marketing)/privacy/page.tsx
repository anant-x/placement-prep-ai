import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How PrepSetu collects, stores and protects your interview data."
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="July 2026">
      <section>
        <h2>Overview</h2>
        <p>
          {SITE.name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) provides AI-powered mock
          interview practice for Indian engineering students. This policy explains
          what data we collect, how we use it, and your rights.
        </p>
      </section>

      <section>
        <h2>Data we collect</h2>
        <ul>
          <li>
            <strong>Interview responses:</strong> Text answers you submit during
            mock interviews, including text created through browser speech recognition.
          </li>
          <li>
            <strong>Profile information:</strong> Role, company preferences, resume
            text (if pasted), job descriptions, project details and weak topics
            you provide during setup.
          </li>
          <li>
            <strong>Resume files:</strong> If you upload a resume, the file is
            processed to extract text for question generation. We do not share
            resume content with other users.
          </li>
          <li>
            <strong>Usage data:</strong> Pages visited, interview completion
            rates and feature usage for product improvement.
          </li>
          <li>
            <strong>Account data:</strong> Email address and authentication
            details when you create an account.
          </li>
        </ul>
      </section>

      <section>
        <h2>How we use your data</h2>
        <ul>
          <li>Generate interview questions and evaluate your answers</li>
          <li>Produce placement-readiness reports and improvement plans</li>
          <li>Track your progress across sessions when saved history is enabled</li>
          <li>Improve product quality and fix errors</li>
        </ul>
        <p>
          <strong>We do not use your interview answers or resume content to
          train PrepSetu-owned models.</strong> Your content may be sent to
          third-party AI providers solely to generate responses for your session.
        </p>
      </section>

      <section>
        <h2>Data retention</h2>
        <ul>
          <li>
            <strong>Guest sessions:</strong> Stored in your browser session only.
            Not persisted on our servers after the session ends.
          </li>
          <li>
            <strong>Saved history:</strong> Retained only when account-based
            history is enabled or you choose to save a report.
          </li>
          <li>
            <strong>Voice input:</strong> Browser speech recognition converts your
            speech to editable answer text. The current version does not upload or
            retain a playable audio recording.
          </li>
          <li>
            <strong>Question audio:</strong> When interviewer voice is enabled, the
            current question text may be sent to ElevenLabs to create spoken audio.
            PrepSetu does not retain that generated audio after playback.
          </li>
        </ul>
      </section>

      <section>
        <h2>Third-party services</h2>
        <p>We use the following third-party services:</p>
        <ul>
          <li>
            <strong>Anthropic:</strong> AI question generation and answer
            evaluation
          </li>
          <li>
            <strong>ElevenLabs:</strong> Interviewer question voice generation when
            you enable spoken questions
          </li>
          <li>
            <strong>Vercel:</strong> Application hosting
          </li>
        </ul>
        <p>
          These providers process data according to their own privacy policies
          and our data processing agreements.
        </p>
      </section>

      <section>
        <h2>Data deletion</h2>
        <p>
          You can request deletion of account-based data through the{" "}
          <Link href="/contact?topic=data-deletion">support form</Link>. The form
          gives you a ticket reference. Guest browser data can be removed by
          clearing site data in your browser.
        </p>
      </section>

      <section>
        <h2>Contact</h2>
        <p>
          Questions about this policy can be submitted through the{" "}
          <Link href="/contact?topic=data-deletion">privacy support form</Link>.
        </p>
      </section>
    </LegalPage>
  );
}
