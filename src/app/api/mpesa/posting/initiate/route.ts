import { NextResponse } from "next/server";
import { createClient as createServerClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { formatPhone, formatTimestamp, getMpesaAccessToken } from "@/lib/mpesa";
import { getPostingFeePaidCount } from "@/lib/posting-fee";

export async function POST(request: Request) {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in to post a property" }, { status: 401 });

  let body: { phone?: string; property?: Record<string, unknown> };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const phone = formatPhone(body.phone ?? "");
  if (!phone || !body.property) {
    return NextResponse.json({ error: "Phone number and property details are required" }, { status: 400 });
  }

  const property = body.property;
  if (!property.id || !property.title || !property.address || !property.county || Number(property.monthly_rent) <= 0) {
    return NextResponse.json({ error: "Complete all required property details" }, { status: 400 });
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
        AccountReference: `POST-${property.id}`,
        TransactionDesc: "House posting fee",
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
      property_id: "POSTING",
      phone,
      amount,
      platform_amount: amount,
      owner_amount_due: 0,
      merchant_request_id: daraja.MerchantRequestID,
      checkout_request_id: daraja.CheckoutRequestID,
      status: "PENDING",
      callback_payload: { property },
    });
    if (error) throw error;

    return NextResponse.json({
      checkoutRequestId: daraja.CheckoutRequestID,
      customerMessage: daraja.CustomerMessage,
      amount,
    });
  } catch (error) {
    console.error("Posting fee initiation error", error);
    return NextResponse.json({ error: "Could not start the posting fee payment" }, { status: 500 });
  }
}
