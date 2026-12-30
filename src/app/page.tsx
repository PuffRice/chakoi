import { hasDatabaseUrl } from "@/db";
import { listSpots } from "@/lib/spots";
import { ExploreClient } from "@/components/ExploreClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const dbConfigured = hasDatabaseUrl();
  let spots: Awaited<ReturnType<typeof listSpots>> = [];

  if (dbConfigured) {
    try {
      spots = await listSpots();
    } catch (err) {
      console.error("Failed to fetch spots on home page:", err);
    }
  }

  return <ExploreClient initialSpots={spots} dbConfigured={dbConfigured} />;
}
