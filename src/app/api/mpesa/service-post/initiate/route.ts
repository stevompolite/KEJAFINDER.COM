import { NextResponse } from "next/server";
import { createClient as createServerClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { formatPhone, formatTimestamp, getMpesaAccessToken } from "@/lib/mpesa";
import { getPostingFeePaidCount } from "@/lib/posting-fee";

export async function POST(request: Request) {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in to post a service" }, { status: 401 });

  let body: { phone?: string; service?: Record<string, string> };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const phone = formatPhone(body.phone ?? "");
  const service = body.service;
  if (!phone || !service) {
    return NextResponse.json({ error: "Phone number and service details are required" }, { status: 400 });
  }
  if (!["Moving", "Cleaning"].includes(service.category)) {
    return NextResponse.json({ error: "Service type must be Moving or Cleaning" }, { status: 400 });
  }
  if (!service.name || !service.area || !service.phone || !service.price || !service.description) {
    return NextResponse.json({ error: "Complete all service details" }, { status: 400 });
  }

  try {
    const { count, error: countError } = await supabase
      .from("mpesa_requests")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "PAID");
    if (countError) throw countError;
    const amount = getPostingFeePaidCount(count ?? 0);

    const { accessToken, baseUrl } = await getMpesaAccessToken();
    const shortcode = process.env.MPESA_SHORTCODE;
    const passkey = process.env.MPESA_PASSKEY;
    const callbackUrl = process.env.MPESA_CALLBACK_URL;
    if (!shortcode || !passkey || !callbackUrl) {
      return NextResponse.json({ error: "M-Pesa configuration is incomplete" }, { status: 500 });
    }

    const timestamp = formatTimestamp();
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");
    const response = await fetch(`${baseUrl}/mpesa/stkpush/v1/processrequest`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: amount,
        PartyA: phone,
        PartyB: shortcode,
        PhoneNumber: phone,
        CallBackURL: callbackUrl,
        AccountReference: `SERVICE-${service.category.toUpperCase()}`,
        TransactionDesc: `${service.category} service posting fee`,
      }),
    });
    const daraja = await response.json();
    if (!response.ok || daraja.errorCode) {
      return NextResponse.json({ error: daraja.errorMessage || "M-Pesa request was rejected" }, { status: 502 });
    }

    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!serviceRoleKey) throw new Error("Supabase service role is not configured");
    const admin = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceRoleKey);
    const { error } = await admin.from("mpesa_requests").insert({
      user_id: user.id,
      property_id: `SERVICE-${service.category.toUpperCase()}`,
      phone,
      amount,
      platform_amount: amount,
      owner_amount_due: 0,
      merchant_request_id: daraja.MerchantRequestID,
      checkout_request_id: daraja.CheckoutRequestID,
      status: "PENDING",
      callback_payload: { service },
    });
    if (error) throw error;

    return NextResponse.json({
      checkoutRequestId: daraja.CheckoutRequestID,
      customerMessage: daraja.CustomerMessage,
      amount,
    });
  } catch (error) {
    console.error("Service posting fee initiation error", error);
    return NextResponse.json({ error: "Could not start the service posting payment" }, { status: 500 });
  }
}
