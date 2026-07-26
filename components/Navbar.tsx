"use client";

import { ChevronDown, LogOut, Menu, UserCircle, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandMark } from "@/components/BrandMark";
import { NAV_LINKS, SITE } from "@/lib/site";

type SessionUser = {
  name: string;
  email: string;
};

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [accountOpen, setAccountOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    let active = true;

    const controller = new AbortController();
    setAccountOpen(false);
    setLogoutError("");

    fetch("/api/auth/me", {
      cache: "no-store",
      credentials: "same-origin",
      signal: controller.signal
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not load the session.");
        }
        return response.json();
      })
      .then((data: { user?: SessionUser | null }) => {
        if (active) {
          setUser(data.user || null);
        }
      })
      .catch(() => {
        // Keep the last confirmed account state through transient navigation errors.
      })
      .finally(() => {
        if (active) {
          setSessionLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  async function logout() {
    setLogoutError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) {
        throw new Error("Could not log out.");
      }
      setUser(null);
      setAccountOpen(false);
      window.location.assign("/");
    } catch {
      setLogoutError("Could not log out. Please retry.");
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/60 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark />
          <span className="text-lg font-bold tracking-tight text-slate-950">
            {SITE.name}
          </span>
        </Link>

        <nav className="relative hidden items-center gap-0.5 lg:flex" aria-label="Main">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.href}
                href={link.href}
                prefetch={!isProtectedDestination(link.href)}
                data-active={active}
                className={`nav-underline rounded-lg px-2.5 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-emerald-50 text-emerald-800"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-950"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/interview/setup"
            prefetch={false}
            className="lift-button ml-1 rounded-lg bg-slate-950 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Start Interview
          </Link>
          {sessionLoading ? (
            <span className="ml-1 inline-flex h-9 items-center rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-500" aria-label="Loading account">
              Account
            </span>
          ) : user ? (
            <div className="relative ml-1">
              <button
                type="button"
                onClick={() => setAccountOpen((current) => !current)}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:border-slate-400"
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                aria-label={`Account for ${user.name}`}
              >
                <UserCircle aria-hidden="true" size={17} />
                {user.name}
                <ChevronDown aria-hidden="true" size={15} />
              </button>
              {accountOpen ? (
                <div role="menu" className="absolute right-0 top-11 w-64 rounded-lg border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="px-3 py-2">
                    <p className="text-sm font-black text-slate-950">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                  <Link
                    href="/account"
                    role="menuitem"
                    onClick={() => setAccountOpen(false)}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <UserCircle aria-hidden="true" size={16} />
                    Account &amp; plan
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void logout()}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-bold text-red-700 hover:bg-red-50"
                  >
                    <LogOut aria-hidden="true" size={16} />
                    Log out
                  </button>
                  {logoutError ? (
                    <p className="px-3 py-2 text-xs font-bold text-red-700" role="alert">
                      {logoutError}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : (
            <Link
              href="/sign-in"
              className="ml-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 transition hover:border-slate-500"
            >
              Login
            </Link>
          )}
        </nav>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 lg:hidden"
          onClick={() => setOpen((current) => !current)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open ? (
        <nav
          className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden"
          aria-label="Mobile"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={!isProtectedDestination(link.href)}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/interview/setup"
              prefetch={false}
              onClick={() => setOpen(false)}
              className="lift-button mt-2 rounded-lg bg-slate-950 px-3 py-3 text-center text-sm font-semibold text-white"
            >
              Start Interview
            </Link>
            {sessionLoading ? (
              <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm font-semibold text-slate-500">
                Loading account…
              </span>
            ) : user ? (
              <div className="grid gap-1">
                <Link
                  href="/account"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-800"
                >
                  Account &amp; plan
                </Link>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="rounded-lg border border-slate-200 px-3 py-3 text-left text-sm font-semibold text-slate-800"
                >
                  Logout {user.name}
                </button>
                {logoutError ? (
                  <p className="px-3 py-2 text-xs font-bold text-red-700" role="alert">
                    {logoutError}
                  </p>
                ) : null}
              </div>
            ) : (
              <Link
                href="/sign-in"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-800"
              >
                Login / Sign Up
              </Link>
            )}
          </div>
        </nav>
      ) : null}
    </header>
  );
}

function isProtectedDestination(href: string) {
  return href === "/interview/setup" || href === "/student-dashboard";
}
