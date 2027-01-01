import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to update property status." }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Administrator access required." }, { status: 403 });
  }

  let body: { propertyId?: string; status?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (
    !body.propertyId ||
    !["draft", "pending", "published", "unavailable", "reserved", "picked"].includes(body.status ?? "")
  ) {
    return NextResponse.json({ error: "Valid property ID and status are required." }, { status: 400 });
  }

  const { error } = await supabase
    .from("properties")
    .update({ status: body.status })
    .eq("id", body.propertyId);
  if (error) {
    console.error("Property status update failed", error);
    return NextResponse.json({ error: "Property status could not be updated." }, { status: 500 });
  }

  return NextResponse.json({ updated: true, status: body.status });
}
