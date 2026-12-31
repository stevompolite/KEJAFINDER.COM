import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Clients do not make M-Pesa payments. Only property owners pay KSh 50 to post." },
    { status: 410 },
  );
}
