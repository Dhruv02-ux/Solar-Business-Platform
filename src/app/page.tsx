import { getPublicCatalog } from "@/lib/data/store";
import { HomeView } from "@/components/public/home-view";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const catalog = await getPublicCatalog();
  return <HomeView {...catalog} />;
}
