"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberPassword, setRememberPassword] = useState(true);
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

  async function resetPassword() {
    if (!email) {
      setMessage("Enter your email first, then select Forgot password.");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setMessage("Password reset email sent. Check your inbox.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to send reset email.");
    } finally {
      setLoading(false);
    }
  }

  async function signInWithGoogle() {
    setLoading(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            prompt: "select_account",
          },
        },
      });
      if (error) throw error;
    } catch (error) {
      const authMessage =
        error instanceof Error ? error.message : "Unable to start Google sign-in.";
      setMessage(
        /unsupported provider|provider is not enabled/i.test(authMessage)
          ? "Google sign-in is not enabled yet. Configure Google in Supabase Authentication, then try again."
          : authMessage,
      );
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-[#f7f8f5] md:grid-cols-2">
      <div className="hidden bg-[url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85')] bg-cover bg-center md:block" />
      <div className="flex items-center justify-center px-6">
        <div className="w-full max-w-md">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold"><span className="grid size-9 place-items-center rounded-full bg-[#1d5638] text-white">S</span>Smart Keja</Link>
          <h1 className="mt-10 text-4xl font-semibold">{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
          <p className="mt-2 text-[#718078]">{mode === "signin" ? "Sign in to manage your rental journey." : "Join to save homes and make bookings."}</p>
          <button type="button" onClick={signInWithGoogle} disabled={loading} className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-[#ccd6cf] bg-white px-5 py-3.5 font-semibold text-[#34443b] disabled:opacity-60">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.26-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.91c1.7-1.57 2.69-3.88 2.69-6.62z"/><path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.91-2.26c-.81.54-1.84.86-3.05.86-2.35 0-4.34-1.59-5.05-3.72H.96v2.33A9 9 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.95 10.7A5.41 5.41 0 0 1 3.66 9c0-.59.1-1.16.29-1.7V4.97H.96A9 9 0 0 0 0 9c0 1.45.35 2.82.96 4.03l2.99-2.33z"/><path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58A8.65 8.65 0 0 0 9 0 9 9 0 0 0 .96 4.97L3.95 7.3C4.66 5.17 6.65 3.58 9 3.58z"/></svg>
            Continue with Google
          </button>
          <div className="my-5 flex items-center gap-3 text-xs text-[#8a9a90]"><span className="h-px flex-1 bg-[#dde4dc]" />or continue with email<span className="h-px flex-1 bg-[#dde4dc]" /></div>
          <form onSubmit={submit} className="mt-8 space-y-4">
            {mode === "signup" && <label className="block text-sm font-semibold">Full name<input value={fullName} onChange={(event) => setFullName(event.target.value)} required className="mt-2 w-full rounded-xl border border-[#ccd6cf] bg-white px-4 py-3 outline-none focus:border-[#1d5638]" placeholder="Jane Doe" /></label>}
            <label className="block text-sm font-semibold">Email<input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required className="mt-2 w-full rounded-xl border border-[#ccd6cf] bg-white px-4 py-3 outline-none focus:border-[#1d5638]" placeholder="you@example.com" /></label>
            <label className="block text-sm font-semibold">Password
              <span className="mt-2 flex items-center rounded-xl border border-[#ccd6cf] bg-white pr-3 focus-within:border-[#1d5638]">
                <input value={password} onChange={(event) => setPassword(event.target.value)} type={showPassword ? "text" : "password"} required minLength={6} className="min-w-0 flex-1 rounded-xl px-4 py-3 outline-none" placeholder="••••••••" autoComplete={rememberPassword ? "current-password" : "off"} />
                <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="grid size-9 place-items-center rounded-lg text-[#718078] hover:bg-[#edf4ed]" aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>
            {mode === "signin" && (
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-[#59685f]"><input type="checkbox" checked={rememberPassword} onChange={(event) => setRememberPassword(event.target.checked)} className="size-4 accent-[#1d5638]" /> Save password for this browser</label>
                <button type="button" onClick={resetPassword} className="font-semibold text-[#1d5638]">Forgot password?</button>
              </div>
            )}
            <button disabled={loading} type="submit" className="w-full rounded-xl bg-[#1d5638] px-5 py-3.5 font-semibold text-white disabled:opacity-60">{loading ? "Please wait..." : mode === "signin" ? "Sign in" : "Create account"}</button>
          </form>
          {message && <p className="mt-4 rounded-xl bg-white p-3 text-sm text-[#59685f]">{message}</p>}
          <button onClick={() => setMode(mode === "signin" ? "signup" : "signin")} className="mt-5 w-full text-sm text-[#718078]">{mode === "signin" ? "New to Smart Keja? Create an account" : "Already have an account? Sign in"}</button>
        </div>
      </div>
    </main>
  );
}
