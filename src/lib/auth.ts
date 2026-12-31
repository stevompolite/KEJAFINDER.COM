import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireRole(roles: Array<"client" | "owner" | "manager" | "admin">) {
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    redirect("/login");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (error || !profile || !roles.includes(profile.role)) redirect("/");
  return { supabase, user, role: profile.role };
}
