import { NextResponse } from "next/server";
import { getDb, hasDatabaseUrl } from "@/db";
import { spotDrinks, spotImages, spots } from "@/db/schema";
import { getCurrentUser, verifySameOrigin } from "@/lib/auth";
import { listSpots } from "@/lib/spots";
import { createSpotSchema, generateSlug } from "@/lib/validation";

export async function GET(request: Request) {
  if (!hasDatabaseUrl()) {
    return NextResponse.json({ spots: [], configured: false });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? undefined;
  const district = searchParams.get("district") ?? undefined;
  const milkType = searchParams.get("milk") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const spotType = searchParams.get("type") ?? undefined;

  try {
    const items = await listSpots({ q, district, milkType, category, spotType });
    return NextResponse.json({ spots: items, configured: true });
  } catch (err) {
    console.error("List spots error:", err);
    return NextResponse.json({ error: "Failed to load spots" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  if (!hasDatabaseUrl()) {
    return NextResponse.json({ error: "Database is not configured" }, { status: 503 });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to add a cha spot" },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createSpotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid spot details" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const slug = generateSlug(data.nameEn || data.area || data.name);

  try {
    const db = getDb();

    const [created] = await db
      .insert(spots)
      .values({
        slug,
        name: data.name,
        nameEn: data.nameEn || null,
        area: data.area,
        district: data.district,
        address: data.address || null,
        description: data.description || null,
        spotType: data.spotType,
        latitude: data.latitude ?? null,
        longitude: data.longitude ?? null,
        openTime: data.is24Hours ? "00:00" : data.openTime || null,
        closeTime: data.is24Hours ? "23:59" : data.closeTime || null,
        is24Hours: data.is24Hours,
        createdById: user.id,
      })
      .returning();

    if (data.drinks.length > 0) {
      await db.insert(spotDrinks).values(
        data.drinks.map((drink) => ({
          spotId: created.id,
          category: drink.category,
          name: drink.name,
          milkType: drink.category === "dudh_cha" ? drink.milkType ?? "condensed" : drink.milkType ?? "none",
          priceBdt: drink.priceBdt,
          isAvailable: true,
        }))
      );
    }

    if (data.imageUrls.length > 0) {
      await db.insert(spotImages).values(
        data.imageUrls.map((url) => ({
          spotId: created.id,
          url,
          uploadedById: user.id,
        }))
      );
    }

    return NextResponse.json({ spot: created }, { status: 201 });
  } catch (err) {
    console.error("Create spot error:", err);
    return NextResponse.json({ error: "Could not save spot" }, { status: 500 });
  }
}
