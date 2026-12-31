"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";

export default function LoginPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const supabase = createClient();
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: `${window.location.origin}/dashboard`,
          },
        });
        if (error) throw error;
        if (data.user && data.user.identities?.length === 0) {
          setMessage("An account with this email already exists. Sign in instead.");
        } else if (data.session) {
          router.push("/dashboard");
          router.refresh();
        } else {
          setMessage("Account created. Check your email for the confirmation link.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/dashboard");
        router.refresh();
      }
    } catch (error) {
      const status =
        typeof error === "object" &&
        error !== null &&
        "status" in error
          ? Number(error.status)
          : null;

      if (status === 429) {
        setMessage("");
      } else {
        setMessage(error instanceof Error ? error.message : "Unable to authenticate.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-[#f7f8f5] md:grid-cols-2">
      <div className="hidden bg-[url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85')] bg-cover bg-center md:block" />
      <div className="flex items-center justify-center px-6">
        <div className="w-full max-w-md">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold"><span className="grid size-9 place-items-center rounded-full bg-[#1d5638] text-white">K</span>Keja Finder</Link>
          <h1 className="mt-10 text-4xl font-semibold">{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
          <p className="mt-2 text-[#718078]">{mode === "signin" ? "Sign in to manage your rental journey." : "Join to save homes and make bookings."}</p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            {mode === "signup" && <label className="block text-sm font-semibold">Full name<input value={fullName} onChange={(event) => setFullName(event.target.value)} required className="mt-2 w-full rounded-xl border border-[#ccd6cf] bg-white px-4 py-3 outline-none focus:border-[#1d5638]" placeholder="Jane Doe" /></label>}
            <label className="block text-sm font-semibold">Email<input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required className="mt-2 w-full rounded-xl border border-[#ccd6cf] bg-white px-4 py-3 outline-none focus:border-[#1d5638]" placeholder="you@example.com" /></label>
            <label className="block text-sm font-semibold">Password<input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required minLength={6} className="mt-2 w-full rounded-xl border border-[#ccd6cf] bg-white px-4 py-3 outline-none focus:border-[#1d5638]" placeholder="••••••••" /></label>
            <button disabled={loading} type="submit" className="w-full rounded-xl bg-[#1d5638] px-5 py-3.5 font-semibold text-white disabled:opacity-60">{loading ? "Please wait..." : mode === "signin" ? "Sign in" : "Create account"}</button>
          </form>
          {message && <p className="mt-4 rounded-xl bg-white p-3 text-sm text-[#59685f]">{message}</p>}
          <button onClick={() => setMode(mode === "signin" ? "signup" : "signin")} className="mt-5 w-full text-sm text-[#718078]">{mode === "signin" ? "New to Keja Finder? Create an account" : "Already have an account? Sign in"}</button>
        </div>
      </div>
    </main>
  );
}
