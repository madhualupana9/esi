import { NextResponse } from "next/server";
import { bookingSchema } from "@/lib/schema";

export async function POST(request: Request) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  const result = bookingSchema.safeParse(payload);

  if (!result.success) {
    return NextResponse.json({ message: "Please check the booking details and try again.", issues: result.error.flatten().fieldErrors }, { status: 400 });
  }

  console.info("New Expert Air Systems booking request", {
    service: result.data.service,
    date: result.data.date,
    time: result.data.time,
    receivedAt: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
