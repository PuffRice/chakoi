import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getSpotBySlug } from "@/lib/spots";
import { SpotDetailClient } from "@/components/SpotDetailClient";

export const dynamic = "force-dynamic";

export default async function SpotDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [data, user] = await Promise.all([getSpotBySlug(slug), getCurrentUser()]);

  if (!data) {
    notFound();
  }

  return (
    <SpotDetailClient
      spot={data.spot}
      initialReviews={data.reviews}
      currentUser={user}
    />
  );
}
