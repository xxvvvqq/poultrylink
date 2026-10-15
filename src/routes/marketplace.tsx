import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ProductCard } from "@/components/market/ProductCard";
import { CategoryFilter, SearchBar } from "@/components/market/SearchBar";
import { CATEGORY_SLUGS, searchListings, shortCity, type MarketQuery } from "@/lib/marketplace";
import { setLocation, useLocation } from "@/lib/location";

const search = z.object({
  q: z.string().optional(),
  category: z.enum(CATEGORY_SLUGS).optional(),
  sort: z.enum(["nearest", "price", "recent"]).optional(),
  verified: z.boolean().optional(),
});

export const Route = createFileRoute("/marketplace")({
  validateSearch: search,
  head: () => ({
    meta: [
      { title: "Buy poultry near you — PoultryLink" },
      { name: "description", content: "Browse broilers, layers, eggs, turkey, cockerels and chicks from local Nigerian farmers." },
      { property: "og:title", content: "Buy poultry near you — PoultryLink" },
      { property: "og:description", content: "Poultry listed by farmers around you, with prices in Naira." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Marketplace,
});

function Marketplace() {
  const s = Route.useSearch();
  const navigate = useNavigate({ from: "/marketplace" });
  const loc = useLocation();
  const query: MarketQuery = {
    q: s.q ?? "",
    ...(s.category !== undefined ? { category: s.category } : {}),
    ...(s.sort !== undefined ? { sort: s.sort } : {}),
    ...(s.verified !== undefined ? { verified: s.verified } : {}),
    near: loc,
  };
  const rows = searchListings(query);
  const set = (patch: Partial<typeof s>) => navigate({ search: (p) => ({ ...p, ...patch }) });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <h1 className="text-2xl font-bold">Buy poultry from farmers near {shortCity(loc)}</h1>
        <div className="mt-4">
          <SearchBar key={s.q ?? ""} {...(s.q !== undefined ? { initialQuery: s.q } : {})} location={loc} onLocationChange={setLocation} placeholder="Search poultry..." submitLabel="Search" onSubmit={(q) => set({ q: q || undefined })} />
        </div>
        <div className="mt-4">
          <CategoryFilter {...(s.category !== undefined ? { active: s.category } : {})} onSelect={(c) => set({ category: c })} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <span className="text-muted-foreground">{rows.length} listings</span>
          <label className="flex items-center gap-1">
            <input type="checkbox" checked={!!s.verified} onChange={(e) => set({ verified: e.target.checked || undefined })} />
            Verified farmers only
          </label>
          <select className="rounded-md border border-border bg-card px-2 py-1" value={s.sort ?? "nearest"} onChange={(e) => set({ sort: e.target.value as "nearest" })} aria-label="Sort">
            <option value="nearest">Nearest</option>
            <option value="price">Lowest price</option>
            <option value="recent">Recently listed</option>
          </select>
        </div>
        {rows.length ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((l) => <ProductCard key={l.id} listing={l} />)}
          </div>
        ) : (
          <p className="mt-8 text-muted-foreground">No poultry matches your search. Try another product or clear filters.</p>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
