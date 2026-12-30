import { NextResponse } from "next/server";
import { destroySession, verifySameOrigin } from "@/lib/auth";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  await destroySession();
  return NextResponse.json({ ok: true });
}
