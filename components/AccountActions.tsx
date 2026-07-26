"use client";

import { Download, KeyRound, Loader2, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { FormEvent, useState } from "react";

export function AccountActions({ initialName }: { initialName: string }) {
  const [name, setName] = useState(initialName);
  const [profileStatus, setProfileStatus] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordStatus, setPasswordStatus] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [loading, setLoading] = useState<"profile" | "password" | "delete" | null>(null);

  async function updateProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading("profile");
    setProfileStatus("");
    try {
      await requestJson("/api/account", "PATCH", { name });
      setProfileStatus("Profile updated. The new name appears after the next page load.");
    } catch (error) {
      setProfileStatus(error instanceof Error ? error.message : "Could not update the profile.");
    } finally {
      setLoading(null);
    }
  }

  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading("password");
    setPasswordStatus("");
    try {
      await requestJson("/api/account/password", "POST", { currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setPasswordStatus("Password updated.");
    } catch (error) {
      setPasswordStatus(error instanceof Error ? error.message : "Could not update the password.");
    } finally {
      setLoading(null);
    }
  }

  async function deleteAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (deleteConfirm !== "DELETE") {
      setPasswordStatus("Type DELETE exactly before removing the account.");
      return;
    }
    setLoading("delete");
    try {
      await requestJson("/api/account", "DELETE", { password: deletePassword });
      window.location.assign("/");
    } catch (error) {
      setPasswordStatus(error instanceof Error ? error.message : "Could not delete the account.");
      setLoading(null);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={updateProfile} className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="text-xl font-black text-slate-950">Profile</h2>
        <label className="mt-4 block text-sm font-bold text-slate-700">
          Display name
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} className="mt-2 h-12 w-full rounded-lg border border-slate-300 px-3" />
        </label>
        <button disabled={loading !== null} className="lift-button mt-4 inline-flex h-11 items-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-black text-white disabled:opacity-60">
          {loading === "profile" ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
          Save profile
        </button>
        {profileStatus ? <p className="mt-3 text-sm font-semibold text-slate-600" role="status">{profileStatus}</p> : null}
      </form>

      <form onSubmit={updatePassword} className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="text-xl font-black text-slate-950">Password</h2>
        <div className="mt-4 grid gap-3">
          <PasswordField label="Current password" value={currentPassword} onChange={setCurrentPassword} autoComplete="current-password" />
          <PasswordField label="New password" value={newPassword} onChange={setNewPassword} autoComplete="new-password" />
        </div>
        <button disabled={loading !== null} className="lift-button mt-4 inline-flex h-11 items-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-black text-white disabled:opacity-60">
          {loading === "password" ? <Loader2 size={17} className="animate-spin" /> : <KeyRound size={17} />}
          Change password
        </button>
        {passwordStatus ? <p className="mt-3 text-sm font-semibold text-slate-600" role="status">{passwordStatus}</p> : null}
      </form>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <h2 className="text-xl font-black text-slate-950">Your data</h2>
        <p className="mt-2 text-sm leading-7 text-slate-600">Download your profile, dashboard state, interview history, plan records and support requests as JSON.</p>
        <Link href="/api/account/export" prefetch={false} className="lift-button mt-4 inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 px-4 text-sm font-black text-slate-950">
          <Download size={17} /> Export account data
        </Link>
      </section>

      <form onSubmit={deleteAccount} className="rounded-lg border border-red-200 bg-red-50 p-5">
        <h2 className="text-xl font-black text-red-950">Delete account</h2>
        <p className="mt-2 text-sm leading-7 text-red-900">This permanently removes your account, dashboard, interview history, plan access and linked support tickets.</p>
        <div className="mt-4 grid gap-3">
          <PasswordField label="Current password" value={deletePassword} onChange={setDeletePassword} autoComplete="current-password" />
          <label className="text-sm font-bold text-red-950">Type DELETE<input value={deleteConfirm} onChange={(event) => setDeleteConfirm(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-red-300 bg-white px-3" /></label>
        </div>
        <button disabled={loading !== null || deleteConfirm !== "DELETE"} className="mt-4 inline-flex h-11 items-center gap-2 rounded-lg bg-red-800 px-4 text-sm font-black text-white disabled:opacity-50">
          {loading === "delete" ? <Loader2 size={17} className="animate-spin" /> : <Trash2 size={17} />}
          Delete permanently
        </button>
      </form>
    </div>
  );
}

function PasswordField({ label, value, onChange, autoComplete }: { label: string; value: string; onChange: (value: string) => void; autoComplete: string }) {
  return <label className="text-sm font-bold text-slate-700">{label}<input type="password" value={value} onChange={(event) => onChange(event.target.value)} minLength={8} maxLength={128} autoComplete={autoComplete} required className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3" /></label>;
}

async function requestJson(url: string, method: string, body: Record<string, string>) {
  const response = await fetch(url, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });
  const data = (await response.json()) as { error?: string };
  if (!response.ok) throw new Error(data.error || "The request failed.");
}
