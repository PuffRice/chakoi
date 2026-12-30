import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, hasDatabaseUrl } from "@/db";
import { reviews, spots } from "@/db/schema";
import { getCurrentUser, verifySameOrigin } from "@/lib/auth";
import { recomputeSpotRating } from "@/lib/spots";
import { createReviewSchema } from "@/lib/validation";

export async function POST(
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
    return NextResponse.json(
      { error: "Please sign in to post a review" },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid review" },
      { status: 400 }
    );
  }

  const { slug } = await context.params;

  try {
    const db = getDb();
    const [spot] = await db
      .select({ id: spots.id })
      .from(spots)
      .where(eq(spots.slug, slug))
      .limit(1);

    if (!spot) {
      return NextResponse.json({ error: "Spot not found" }, { status: 404 });
    }

    const [created] = await db
      .insert(reviews)
      .values({
        spotId: spot.id,
        userId: user.id,
        rating: parsed.data.rating,
        comment: parsed.data.comment || null,
      })
      .returning();

    await recomputeSpotRating(spot.id);

    return NextResponse.json(
      {
        review: {
          ...created,
          userName: user.name,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create review error:", err);
    return NextResponse.json({ error: "Could not save review" }, { status: 500 });
  }
}
