"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { FOOTER_LINKS, SITE } from "@/lib/site";

export function Footer() {
  const pathname = usePathname();
  const compact = pathname === "/student-dashboard";

  return (
    <footer className="border-t border-slate-200 bg-white/80">
      <div className={`mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 ${compact ? "py-6" : "py-12"}`}>
        {compact ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <BrandMark />
              <span className="text-lg font-bold text-slate-950">{SITE.name}</span>
            </div>
            <p className="max-w-2xl text-sm text-slate-600">
              Private placement workspace · AI feedback is practice guidance, not a hiring decision.
            </p>
          </div>
        ) : (
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <BrandMark />
              <span className="text-lg font-bold text-slate-950">{SITE.name}</span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-6 text-slate-600">
              {SITE.tagline}. Realistic mock interviews with adaptive follow-ups
              and placement-readiness reports.
            </p>
            <p className="mt-4 text-xs text-slate-500">
              AI feedback is for practice only and does not guarantee placement
              outcomes.
            </p>
          </div>

          <FooterColumn title="Product" links={FOOTER_LINKS.product} />
          <FooterColumn title="Company" links={FOOTER_LINKS.company} />
          <FooterColumn title="Legal" links={FOOTER_LINKS.legal} />
        </div>
        )}

        <div className={`${compact ? "mt-5" : "mt-10"} flex flex-col gap-3 border-t border-slate-200 pt-6 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between`}>
          <p>&copy; {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
          <div className="flex flex-wrap gap-4">
            <Link href="/privacy" className="hover:text-slate-950">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-slate-950">
              Terms
            </Link>
            <Link href="/security" className="hover:text-slate-950">
              Security
            </Link>
            <Link href="/contact" className="hover:text-slate-950">
              Contact
            </Link>
            <Link href="/contact" className="font-semibold text-emerald-700 hover:text-emerald-900">
              Support request
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links
}: {
  title: string;
  links: ReadonlyArray<{ href: string; label: string }>;
}) {
  return (
    <div>
      <h3 className="text-sm font-bold uppercase tracking-wide text-slate-950">
        {title}
      </h3>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              prefetch={!isProtectedDestination(link.href)}
              className="text-sm text-slate-600 transition hover:text-slate-950"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function isProtectedDestination(href: string) {
  return href === "/interview/setup" || href === "/student-dashboard";
}
