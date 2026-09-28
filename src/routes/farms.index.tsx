import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { FarmCard } from "@/components/market/FarmCard";
import { FARMS } from "@/lib/marketplace";

export const Route = createFileRoute("/farms/")({
  head: () => ({
    meta: [
      { title: "Poultry farms — PoultryLink" },
      { name: "description", content: "Local poultry farms selling on PoultryLink." },
      { property: "og:title", content: "Poultry farms — PoultryLink" },
      { property: "og:description", content: "Browse verified local poultry farms." },
    ],
  }),
  component: () => (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <h1 className="text-2xl font-bold">Farms</h1>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {[...FARMS].sort((a, b) => a.distanceKm - b.distanceKm).map((f) => <FarmCard key={f.id} farm={f} />)}
        </div>
      </main>
      <SiteFooter />
    </div>
  ),
});
