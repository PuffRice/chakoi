import { hasDatabaseUrl } from "@/db";
import { listSpots } from "@/lib/spots";
import { MapPageClient } from "@/components/MapPageClient";

export const dynamic = "force-dynamic";

export default async function MapPage() {
  let spots: Awaited<ReturnType<typeof listSpots>> = [];
  if (hasDatabaseUrl()) {
    try {
      spots = await listSpots();
    } catch (err) {
      console.error("Failed to fetch spots for map page:", err);
    }
  }
  return <MapPageClient spots={spots} />;
}
