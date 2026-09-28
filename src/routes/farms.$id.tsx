import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ProductCard, VerifiedMark } from "@/components/market/ProductCard";
import { farmListings, getFarm, withFarm } from "@/lib/marketplace";

export const Route = createFileRoute("/farms/$id")({
  loader: ({ params }) => {
    const f = getFarm(params.id);
    if (!f) throw notFound();
    return f;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} — PoultryLink` },
          { name: "description", content: loaderData.about },
          { property: "og:title", content: `${loaderData.name} — PoultryLink` },
          { property: "og:description", content: loaderData.about },
        ]
      : [{ title: "Farm not found" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => <p className="p-8">Farm not found. <Link to="/farms" className="underline">All farms</Link></p>,
  errorComponent: () => <p className="p-8">This farm didn't load.</p>,
  component: FarmPage,
});

function FarmPage() {
  const f = Route.useLoaderData();
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-6">
        <img src={f.image} alt={f.name} width={1024} height={768} className="h-48 w-full rounded-md object-cover" />
        <h1 className="mt-4 text-2xl font-bold">{f.name}</h1>
        <VerifiedMark verified={f.verified} />
        <p className="text-sm text-muted-foreground">{f.location} · Rating {f.rating.toFixed(1)} · {f.completedOrders} completed orders</p>
        <p className="mt-3">{f.about}</p>
        <p className="mt-2 text-sm">Pickup: {f.pickup}</p>
        <p className="text-sm">Delivery: {f.delivery}</p>
        <a href={`tel:${f.phone.replace(/\s/g, "")}`} className="mt-2 inline-block text-sm font-medium text-primary underline">Contact farmer: {f.phone}</a>
        <h2 className="mt-6 text-lg font-semibold">Available poultry</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {farmListings(f.id).map((l) => <ProductCard key={l.id} listing={withFarm(l)} />)}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
