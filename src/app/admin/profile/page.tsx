"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Camera, LoaderCircle, Save, UserCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";

export default function AdminProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("/admin-profile.png");

  useEffect(() => {
    async function loadProfile() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setMessage("Sign in to manage the admin profile.");
          setLoading(false);
          return;
        }
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name,phone,avatar_url,role")
          .eq("id", user.id)
          .maybeSingle();
        if (profile?.role !== "admin") {
          setMessage("Administrator access required.");
          setLoading(false);
          return;
        }
        setFullName(profile.full_name ?? "");
        setPhone(profile.phone ?? "");
        setAvatarUrl(profile.avatar_url || "/admin-profile.png");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Profile details could not be loaded.");
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
    const fallback = window.setTimeout(() => setLoading(false), 3000);
    return () => window.clearTimeout(fallback);
  }, []);

  async function uploadPhoto(file: File) {
    setSaving(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Sign in to upload a profile photo.");
      if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
      if (file.size > 5 * 1024 * 1024) throw new Error("The photo must be smaller than 5 MB.");

      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${user.id}/profiles/${user.id}.${extension}`;
      const { error: uploadError } = await supabase.storage
        .from("profile-images")
        .upload(path, file, { cacheControl: "3600", upsert: true, contentType: file.type });
      if (uploadError) throw uploadError;
      const { data: publicUrl } = supabase.storage.from("profile-images").getPublicUrl(path);
      const nextAvatarUrl = `${publicUrl.publicUrl}?v=${Date.now()}`;
      const { error: profileError } = await supabase
        .from("profiles")
        .update({ avatar_url: nextAvatarUrl })
        .eq("id", user.id);
      if (profileError) throw profileError;
      setAvatarUrl(nextAvatarUrl);
      setMessage("Profile photo updated.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Photo could not be uploaded.");
    } finally {
      setSaving(false);
    }
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Sign in to update the profile.");
      const { error } = await supabase
        .from("profiles")
        .update({ full_name: fullName.trim(), phone: phone.trim() })
        .eq("id", user.id);
      if (error) throw error;
      setMessage("Profile saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Profile could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f6f3] px-6 py-10 text-[#17231d]">
      <div className="mx-auto max-w-3xl">
        <Link href="/admin" className="flex items-center gap-2 text-sm font-semibold text-[#1d5638]"><ArrowLeft size={16} /> Back to owner dashboard</Link>
        <section className="mt-5 rounded-3xl border border-[#dde4dc] bg-white p-6 md:p-8">
          <h1 className="text-3xl font-semibold">Admin profile</h1>
          {loading && (
            <div className="mt-5 flex items-center gap-2 text-sm text-[#718078]"><LoaderCircle className="animate-spin" size={16} /> Loading profile details...</div>
          )}
            <form onSubmit={saveProfile} className="mt-8">
              <div className="flex flex-col items-center gap-5 sm:flex-row">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Admin profile" className="size-32 rounded-full object-cover ring-4 ring-[#edf4ed]" />
                ) : (
                  <div className="grid size-32 place-items-center rounded-full bg-[#edf4ed] text-[#1d5638]"><UserCircle size={70} /></div>
                )}
                <label className="rounded-xl border border-[#ccd6cf] px-5 py-3 text-sm font-semibold">
                  <span className="flex items-center gap-2"><Camera size={17} /> Choose profile photo</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="mt-3 block w-full text-sm" onChange={(event) => event.target.files?.[0] && uploadPhoto(event.target.files[0])} />
                </label>
              </div>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-semibold">Full name<input required value={fullName} onChange={(event) => setFullName(event.target.value)} className="mt-2 w-full rounded-xl border border-[#ccd6cf] px-4 py-3" /></label>
                <label className="text-sm font-semibold">Phone number<input value={phone} onChange={(event) => setPhone(event.target.value)} className="mt-2 w-full rounded-xl border border-[#ccd6cf] px-4 py-3" /></label>
              </div>
              {message && <p className="mt-5 rounded-xl bg-[#edf4ed] p-4 text-sm font-semibold text-[#31533e]" role="status">{message}</p>}
              <div className="mt-6 flex flex-wrap gap-3">
                <button disabled={saving} type="submit" className="flex items-center gap-2 rounded-xl bg-[#1d5638] px-5 py-3 font-semibold text-white disabled:opacity-60"><Save size={17} /> Save profile</button>
                <Link href="/admin" className="rounded-xl border border-[#ccd6cf] px-5 py-3 text-sm font-semibold">Continue to owner dashboard</Link>
              </div>
            </form>
        </section>
      </div>
    </main>
  );
}
