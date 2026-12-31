import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

type CallbackMetadataItem = { Name?: string; Value?: string | number };
type CallbackPayload = {
  Body?: {
    stkCallback?: {
      CheckoutRequestID?: string;
      ResultCode?: number;
      ResultDesc?: string;
      CallbackMetadata?: { Item?: CallbackMetadataItem[] };
    };
  };
};
type PropertyPayload = {
  id: string;
  title: string;
  description: string;
  address: string;
  county: string;
  monthly_rent: number;
  deposit: number;
  beds: number;
  baths: number;
  images: string[];
  videos: string[];
};
type ServicePayload = {
  name: string;
  category: "Moving" | "Cleaning";
  area: string;
  phone: string;
  price: string;
  description: string;
  images: string[];
  videos: string[];
};
type PaymentRequestPayload = {
  property?: PropertyPayload;
  service?: ServicePayload;
};

export async function POST(request: Request) {
  let payload: CallbackPayload;
  try {
    payload = await request.json() as CallbackPayload;
  } catch {
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Invalid JSON" });
  }

  const body = payload?.Body?.stkCallback;
  if (!body?.CheckoutRequestID) {
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Missing CheckoutRequestID" });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    console.error("Supabase callback credentials are not configured");
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Service unavailable" });
  }

  const admin = createClient(url, serviceRoleKey);
  const { data: requestRow, error: lookupError } = await admin
    .from("mpesa_requests")
    .select("*")
    .eq("checkout_request_id", body.CheckoutRequestID)
    .maybeSingle();

  if (lookupError) {
    console.error("M-Pesa callback lookup failed", lookupError);
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Lookup failed" });
  }
  if (!requestRow) {
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Unknown checkout" });
  }
  if (requestRow.status !== "PENDING") {
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Already processed" });
  }

  if (body.ResultCode !== 0) {
    await admin
      .from("mpesa_requests")
      .update({
        status: "FAILED",
        result_code: body.ResultCode,
        result_desc: body.ResultDesc,
        callback_payload: payload,
        processed_at: new Date().toISOString(),
      })
      .eq("id", requestRow.id);
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Recorded" });
  }

  const metadata = Array.isArray(body.CallbackMetadata?.Item)
    ? body.CallbackMetadata.Item
    : [];
  const receipt = metadata.find((item) => item.Name === "MpesaReceiptNumber")?.Value;
  const paidAmount = Number(metadata.find((item) => item.Name === "Amount")?.Value ?? 0);

  if (!receipt || paidAmount !== Number(requestRow.amount)) {
    await admin
      .from("mpesa_requests")
      .update({
        status: "FAILED",
        result_code: 2,
        result_desc: "Receipt or amount mismatch",
        callback_payload: payload,
        processed_at: new Date().toISOString(),
      })
      .eq("id", requestRow.id);
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Amount validation failed" });
  }

  if (requestRow.property_id === "POSTING") {
    const paymentPayload = requestRow.callback_payload as PaymentRequestPayload | null;
    const property = paymentPayload?.property;
    if (!property?.id) {
      await admin.from("mpesa_requests").update({
        status: "FAILED",
        result_code: 2,
        result_desc: "Posting property details missing",
        callback_payload: payload,
        processed_at: new Date().toISOString(),
      }).eq("id", requestRow.id);
      return NextResponse.json({ ResultCode: 1, ResultDesc: "Posting details missing" });
    }

    const { error: propertyError } = await admin.from("properties").insert({
      id: property.id,
      owner_id: requestRow.user_id,
      title: property.title,
      description: property.description,
      address: property.address,
      county: property.county,
      monthly_rent: Number(property.monthly_rent),
      deposit: Number(property.deposit),
      beds: Number(property.beds),
      baths: Number(property.baths),
      status: "pending",
      images: property.images,
      videos: property.videos ?? [],
    });
    if (propertyError) {
      console.error("Paid posting property insert failed", propertyError);
      return NextResponse.json({ ResultCode: 1, ResultDesc: "Property insert failed" });
    }
  }

  if (requestRow.property_id?.startsWith("SERVICE-")) {
    const paymentPayload = requestRow.callback_payload as PaymentRequestPayload | null;
    const service = paymentPayload?.service;
    if (!service?.name || !["Moving", "Cleaning"].includes(service.category)) {
      await admin.from("mpesa_requests").update({
        status: "FAILED",
        result_code: 2,
        result_desc: "Service posting details missing",
        callback_payload: payload,
        processed_at: new Date().toISOString(),
      }).eq("id", requestRow.id);
      return NextResponse.json({ ResultCode: 1, ResultDesc: "Service details missing" });
    }

    const { error: serviceError } = await admin.from("service_companies").insert({
      owner_id: requestRow.user_id,
      name: service.name,
      category: service.category,
      area: service.area,
      phone: service.phone,
      price: `From KSh ${service.price}`,
      description: service.description,
      images: service.images ?? [],
      videos: service.videos ?? [],
      status: "pending",
    });
    if (serviceError) {
      console.error("Paid service post insert failed", serviceError);
      return NextResponse.json({ ResultCode: 1, ResultDesc: "Service insert failed" });
    }
  }

  const { error: updateError } = await admin
    .from("mpesa_requests")
    .update({
      status: "PAID",
      mpesa_receipt: String(receipt),
      paid_amount: paidAmount,
      result_code: 0,
      result_desc: body.ResultDesc,
      callback_payload: payload,
      processed_at: new Date().toISOString(),
      owner_payout_status: "PENDING",
    })
    .eq("id", requestRow.id);

  if (updateError) {
    console.error("M-Pesa callback update failed", updateError);
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Update failed" });
  }

  return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
}
