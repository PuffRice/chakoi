import { getCurrentUser } from "@/lib/auth";
import { AddSpotPageClient } from "@/components/AddSpotPageClient";

export const dynamic = "force-dynamic";

export default async function AddSpotPage() {
  const user = await getCurrentUser();
  return <AddSpotPageClient user={user} />;
}
