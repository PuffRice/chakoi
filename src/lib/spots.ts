import { and, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { getDb, hasDatabaseUrl } from "@/db";
import { reviews, spotDrinks, spotImages, spots, users } from "@/db/schema";

export interface SpotWithDetails {
  id: string;
  slug: string;
  name: string;
  nameEn: string | null;
  area: string;
  district: string;
  address: string | null;
  description: string | null;
  spotType: string;
  latitude: number | null;
  longitude: number | null;
  openTime: string | null;
  closeTime: string | null;
  is24Hours: boolean;
  avgRating: number;
  reviewCount: number;
  createdById: string | null;
  createdAt: Date;
  drinks: {
    id: string;
    category: string;
    name: string;
    milkType: string | null;
    priceBdt: number;
    isAvailable: boolean;
  }[];
  images: {
    id: string;
    url: string;
    caption: string | null;
  }[];
}

export interface SpotReviewItem {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
  userName: string;
  userId: string;
}

export interface SpotFilter {
  q?: string;
  district?: string;
  milkType?: string;
  category?: string;
  spotType?: string;
}

export async function listSpots(filter: SpotFilter = {}): Promise<SpotWithDetails[]> {
  if (!hasDatabaseUrl()) return [];
  const db = getDb();

  const conditions = [];
  if (filter.q && filter.q.trim()) {
    const pattern = `%${filter.q.trim()}%`;
    conditions.push(
      or(
        ilike(spots.name, pattern),
        ilike(spots.nameEn, pattern),
        ilike(spots.area, pattern),
        ilike(spots.district, pattern),
        ilike(spots.address, pattern)
      )
    );
  }
  if (filter.district && filter.district !== "all") {
    conditions.push(eq(spots.district, filter.district));
  }
  if (filter.spotType && filter.spotType !== "all") {
    conditions.push(eq(spots.spotType, filter.spotType));
  }

  const spotRows = await db
    .select()
    .from(spots)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(spots.avgRating), desc(spots.createdAt))
    .limit(120);

  if (spotRows.length === 0) return [];

  const spotIds = spotRows.map((s) => s.id);
  const [drinkRows, imageRows] = await Promise.all([
    db.select().from(spotDrinks).where(inArray(spotDrinks.spotId, spotIds)),
    db.select().from(spotImages).where(inArray(spotImages.spotId, spotIds)),
  ]);

  const drinksBySpot = new Map<string, typeof drinkRows>();
  for (const d of drinkRows) {
    const list = drinksBySpot.get(d.spotId) ?? [];
    list.push(d);
    drinksBySpot.set(d.spotId, list);
  }

  const imagesBySpot = new Map<string, typeof imageRows>();
  for (const img of imageRows) {
    const list = imagesBySpot.get(img.spotId) ?? [];
    list.push(img);
    imagesBySpot.set(img.spotId, list);
  }

  let result: SpotWithDetails[] = spotRows.map((s) => ({
    ...s,
    drinks: (drinksBySpot.get(s.id) ?? []).map((d) => ({
      id: d.id,
      category: d.category,
      name: d.name,
      milkType: d.milkType,
      priceBdt: d.priceBdt,
      isAvailable: d.isAvailable,
    })),
    images: (imagesBySpot.get(s.id) ?? []).map((img) => ({
      id: img.id,
      url: img.url,
      caption: img.caption,
    })),
  }));

  // Filter by milk type (for dudh cha!)
  if (filter.milkType && filter.milkType !== "all") {
    result = result.filter((s) =>
      s.drinks.some((d) => d.milkType === filter.milkType && d.isAvailable)
    );
  }

  // Filter by drink category
  if (filter.category && filter.category !== "all") {
    result = result.filter((s) =>
      s.drinks.some((d) => d.category === filter.category && d.isAvailable)
    );
  }

  return result;
}

export async function getSpotBySlug(
  slug: string
): Promise<{ spot: SpotWithDetails; reviews: SpotReviewItem[] } | null> {
  if (!hasDatabaseUrl()) return null;
  const db = getDb();

  const [spotRow] = await db.select().from(spots).where(eq(spots.slug, slug)).limit(1);
  if (!spotRow) return null;

  const [drinkRows, imageRows, reviewRows] = await Promise.all([
    db.select().from(spotDrinks).where(eq(spotDrinks.spotId, spotRow.id)),
    db
      .select()
      .from(spotImages)
      .where(eq(spotImages.spotId, spotRow.id))
      .orderBy(desc(spotImages.createdAt)),
    db
      .select({
        id: reviews.id,
        rating: reviews.rating,
        comment: reviews.comment,
        createdAt: reviews.createdAt,
        userName: users.name,
        userId: reviews.userId,
      })
      .from(reviews)
      .innerJoin(users, eq(reviews.userId, users.id))
      .where(eq(reviews.spotId, spotRow.id))
      .orderBy(desc(reviews.createdAt)),
  ]);

  return {
    spot: {
      ...spotRow,
      drinks: drinkRows.map((d) => ({
        id: d.id,
        category: d.category,
        name: d.name,
        milkType: d.milkType,
        priceBdt: d.priceBdt,
        isAvailable: d.isAvailable,
      })),
      images: imageRows.map((img) => ({
        id: img.id,
        url: img.url,
        caption: img.caption,
      })),
    },
    reviews: reviewRows,
  };
}

export async function recomputeSpotRating(spotId: string): Promise<void> {
  const db = getDb();
  const [agg] = await db
    .select({
      avg: sql<number>`coalesce(avg(${reviews.rating}), 0)`,
      count: sql<number>`count(${reviews.id})`,
    })
    .from(reviews)
    .where(eq(reviews.spotId, spotId));

  await db
    .update(spots)
    .set({
      avgRating: Number(Number(agg?.avg ?? 0).toFixed(2)),
      reviewCount: Number(agg?.count ?? 0),
      updatedAt: new Date(),
    })
    .where(eq(spots.id, spotId));
}
