import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Clients do not make M-Pesa payments. Only property owners and service companies pay posting fees." },
    { status: 410 },
  );
}
