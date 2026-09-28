import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AvailabilityTag, SaveButton, VerifiedMark } from "@/components/market/ProductCard";
import { Button } from "@/components/ui/button";
import { categoryImage, formatDistance, formatNaira, getListing, withFarm } from "@/lib/marketplace";

export const Route = createFileRoute("/products/$id")({
  loader: ({ params }) => {
    const l = getListing(params.id);
    if (!l) throw notFound();
    return withFarm(l);
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} — ${loaderData.farm.name} | PoultryLink` },
          { name: "description", content: loaderData.description },
          { property: "og:title", content: `${loaderData.name} — PoultryLink` },
          { property: "og:description", content: loaderData.description },
        ]
      : [{ title: "Listing not found" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => <p className="p-8">Listing not found. <Link to="/marketplace" className="underline">Back to marketplace</Link></p>,
  errorComponent: () => <p className="p-8">This listing didn't load.</p>,
  component: Product,
});

function Product() {
  const l = Route.useLoaderData();
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 md:grid-cols-2">
        <img src={categoryImage(l.category)} alt={l.name} width={1024} height={768} className="aspect-[4/3] w-full rounded-md object-cover" />
        <div>
          <h1 className="text-2xl font-bold">{l.name}</h1>
          <p className="mt-1 text-sm">
            <Link to="/farms/$id" params={{ id: l.farm.id }} className="underline">{l.farm.name}</Link>{" "}
            <VerifiedMark verified={l.farm.verified} />
          </p>
          <p className="text-sm text-muted-foreground">{l.farm.location} · {formatDistance(l.farm.distanceKm)}</p>
          <p className="mt-3 text-2xl font-bold">{formatNaira(l.price)} <span className="text-base font-normal text-muted-foreground">/ {l.unit}</span></p>
          <p className="mt-1">{l.quantity.toLocaleString()} {l.quantityUnit} available · Minimum order {l.minOrder}</p>
          <div className="mt-2"><AvailabilityTag a={l.availability} /></div>
          <p className="mt-2 text-sm">Pickup: {l.pickup ? "Yes" : "No"} · Delivery: {l.delivery ? "Yes" : "No"}</p>
          <div className="mt-4 flex gap-2">
            <Button asChild><Link to="/auth" search={{ mode: "signup", role: "buyer" }}>Request to buy</Link></Button>
            <Button asChild variant="outline"><a href={`tel:${l.farm.phone.replace(/\s/g, "")}`}>Contact farmer</a></Button>
            <SaveButton id={l.id} />
          </div>
          <h2 className="mt-6 font-semibold">Description</h2>
          <p className="text-sm text-muted-foreground">{l.description}</p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
