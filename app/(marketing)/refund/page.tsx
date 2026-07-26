import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Access & Refunds",
  description: "Access and refund information for PrepSetu."
};

export default function RefundPage() {
  return (
    <LegalPage title="Access & Refunds" updated="July 2026">
      <section>
        <h2>Plan access</h2>
        <p>
          PrepSetu offers student and college preparation plans. Access starts
          after account creation and plan activation.
        </p>
      </section>

      <section>
        <h2>Refunds</h2>
        <p>
          If a payment is collected and you cannot access the plan, contact
          support within 7 days with the email address used for the transaction.
          We acknowledge requests within 2 business days and aim to restore access
          or decide the refund within 7 business days. Duplicate charges, verified
          payment without plan activation, and prolonged service failures are
          eligible for correction or refund. Consumed digital access is generally
          non-refundable unless required by applicable law.
        </p>
      </section>

      <section>
        <h2>Payment disputes</h2>
        <p>
          Include the account email, plan, payment-provider reference and the date
          of payment in the billing support form. We check the signed provider event
          and the account entitlement before deciding the request. This does not
          limit rights available under applicable consumer law.
        </p>
      </section>

      <section>
        <h2>Access changes</h2>
        <p>
          You can stop using PrepSetu at any time. You can also request deletion
          of account-based data by contacting support.
        </p>
      </section>

      <section>
        <h2>Contact</h2>
        <p>
          Use the <Link href="/contact?topic=billing">billing support form</Link>{" "}
          for payment or access questions. Every request receives a reference.
        </p>
      </section>
    </LegalPage>
  );
}
