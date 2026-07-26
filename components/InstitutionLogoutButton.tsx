"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";

export function InstitutionLogoutButton({ institutionId }: { institutionId: string }) {
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    await fetch("/api/institutions/logout", { method: "POST" });
    window.location.assign(`/institution/${institutionId}/access`);
  }

  return <button type="button" onClick={() => void logout()} disabled={loading} className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-black text-slate-700 disabled:opacity-60"><LogOut size={16} /> {loading ? "Closing..." : "Close dashboard"}</button>;
}
