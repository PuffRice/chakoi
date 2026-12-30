import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, hasDatabaseUrl } from "@/db";
import { spots } from "@/db/schema";
import { getCurrentUser, verifySameOrigin } from "@/lib/auth";
import { getSpotBySlug } from "@/lib/spots";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  if (!hasDatabaseUrl()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }

  try {
    const data = await getSpotBySlug(slug);
    if (!data) {
      return NextResponse.json({ error: "Spot not found" }, { status: 404 });
    }
    return NextResponse.json(data);
  } catch (err) {
    console.error("Get spot error:", err);
    return NextResponse.json({ error: "Failed to load spot" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  if (!hasDatabaseUrl()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await context.params;
  try {
    const db = getDb();
    const [spot] = await db.select().from(spots).where(eq(spots.slug, slug)).limit(1);
    if (!spot) {
      return NextResponse.json({ error: "Spot not found" }, { status: 404 });
    }

    if (spot.createdById !== user.id && user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await db.delete(spots).where(eq(spots.id, spot.id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete spot error:", err);
    return NextResponse.json({ error: "Failed to delete spot" }, { status: 500 });
  }
}
