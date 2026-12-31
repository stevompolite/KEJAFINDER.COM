"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  async function updatePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password !== confirmation) {
      setMessage("Passwords do not match.");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setMessage("Password updated successfully.");
      setTimeout(() => router.push("/login"), 900);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to update password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f8f5] px-6">
      <form onSubmit={updatePassword} className="w-full max-w-md rounded-3xl border border-[#dfe5de] bg-white p-8 shadow-[0_12px_35px_rgba(28,73,48,0.08)]">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold"><span className="grid size-9 place-items-center rounded-full bg-[#1d5638] text-white">K</span>Keja Finder</Link>
        <h1 className="mt-8 text-3xl font-semibold">Reset password</h1>
        <p className="mt-2 text-sm text-[#718078]">Enter and save a new password for your account.</p>
        <label className="mt-6 block text-sm font-semibold">New password
          <span className="mt-2 flex items-center rounded-xl border border-[#ccd6cf] pr-3">
            <input value={password} onChange={(event) => setPassword(event.target.value)} type={showPassword ? "text" : "password"} required minLength={6} autoComplete="new-password" className="min-w-0 flex-1 rounded-xl px-4 py-3 outline-none" />
            <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="grid size-9 place-items-center rounded-lg text-[#718078]" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </span>
        </label>
        <label className="mt-4 block text-sm font-semibold">Confirm new password
          <input value={confirmation} onChange={(event) => setConfirmation(event.target.value)} type={showPassword ? "text" : "password"} required minLength={6} autoComplete="new-password" className="mt-2 w-full rounded-xl border border-[#ccd6cf] px-4 py-3 outline-none" />
        </label>
        <button disabled={loading} type="submit" className="mt-6 w-full rounded-xl bg-[#1d5638] px-5 py-3.5 font-semibold text-white disabled:opacity-60">{loading ? "Saving..." : "Save new password"}</button>
        {message && <p className="mt-4 rounded-xl bg-[#eef4ef] p-3 text-sm text-[#31533e]" role="status">{message}</p>}
      </form>
    </main>
  );
}
