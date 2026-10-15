import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { FarmCard } from "@/components/market/FarmCard";
import { FARMS, farmDistanceFrom, shortCity } from "@/lib/marketplace";
import { useLocation } from "@/lib/location";

export const Route = createFileRoute("/farms/")({
  head: () => ({
    meta: [
      { title: "Poultry farms — PoultryLink" },
      { name: "description", content: "Local poultry farms selling on PoultryLink." },
      { property: "og:title", content: "Poultry farms — PoultryLink" },
      { property: "og:description", content: "Browse verified local poultry farms." },
    ],
  }),
  component: FarmsPage,
});

function FarmsPage() {
  const location = useLocation();
  const farms = FARMS.map((f) => ({ ...f, distanceKm: farmDistanceFrom(f, location) })).sort(
    (a, b) => a.distanceKm - b.distanceKm,
  );
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <h1 className="text-2xl font-bold">Poultry farms near {shortCity(location)}</h1>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {farms.map((f) => <FarmCard key={f.id} farm={f} />)}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
