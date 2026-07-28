import { NextResponse } from "next/server";

// This debug endpoint has been disabled for security.
// All diagnostic functionality has been removed from production.
export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}
