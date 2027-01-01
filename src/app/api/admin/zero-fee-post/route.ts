import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to post." }, { status: 401 });
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || profile?.role !== "admin") {
    return NextResponse.json({ error: "Only administrators can use zero-fee posting." }, { status: 403 });
  }

  let body: {
    kind?: "property" | "service";
    property?: Record<string, unknown>;
    service?: Record<string, unknown>;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    return NextResponse.json({ error: "Server admin configuration is incomplete." }, { status: 500 });
  }

  const admin = createAdminClient(url, serviceRoleKey);

  if (body.kind === "property") {
    const property = body.property;
    if (
      !property ||
      !property.title ||
      !property.address ||
      !property.county ||
      Number(property.monthly_rent) <= 0
    ) {
      return NextResponse.json({ error: "Complete all required property details." }, { status: 400 });
    }

    const { error } = await admin.from("properties").insert({
      id: property.id,
      owner_id: user.id,
      title: property.title,
      description: property.description ?? "",
      address: property.address,
      county: property.county,
      monthly_rent: property.monthly_rent,
      deposit: property.deposit ?? 0,
      beds: property.beds ?? 0,
      baths: property.baths ?? 0,
      images: property.images ?? [],
      videos: property.videos ?? [],
      status: "published",
    });
    if (error) {
      console.error("Admin property posting failed", error);
      return NextResponse.json({ error: "Property could not be posted." }, { status: 500 });
    }
    return NextResponse.json({ posted: true, kind: "property" });
  }

  if (body.kind === "service") {
    const service = body.service;
    if (
      !service ||
      !service.name ||
      !service.category ||
      !service.area ||
      !service.phone ||
      !service.price ||
      !service.description
    ) {
      return NextResponse.json({ error: "Complete all required service details." }, { status: 400 });
    }

    const { error } = await admin.from("service_companies").insert({
      owner_id: user.id,
      name: service.name,
      category: service.category,
      area: service.area,
      phone: service.phone,
      price: service.price,
      description: service.description,
      status: "published",
    });
    if (error) {
      console.error("Admin service posting failed", error);
      return NextResponse.json({ error: "Service could not be posted." }, { status: 500 });
    }
    return NextResponse.json({ posted: true, kind: "service" });
  }

  return NextResponse.json({ error: "Unsupported posting type." }, { status: 400 });
}
