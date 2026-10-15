import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ClipboardList, MapPin, Search, ShoppingBasket } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SearchBar, CategoryFilter } from "@/components/market/SearchBar";
import { ProductCard } from "@/components/market/ProductCard";
import { FarmCard } from "@/components/market/FarmCard";
import { Button } from "@/components/ui/button";
import { nearbyFarms, nearbyListings, popularCategories, shortCity } from "@/lib/marketplace";
import { setLocation, useLocation } from "@/lib/location";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PoultryLink — Find poultry near you" },
      {
        name: "description",
        content:
          "Buy broilers, eggs, turkey and more directly from local poultry farmers. Search what's available near you, or post a request and let farms respond.",
      },
      { property: "og:title", content: "PoultryLink — Find poultry near you" },
      {
        property: "og:description",
        content: "Buy from local poultry farmers. Search listings near you or post a request.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const location = useLocation();
  const city = shortCity(location);

  const nearListings = nearbyListings(location, 8);
  const nearFarms = nearbyFarms(location, 3);

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      {/* Hero + search */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-3xl px-4 py-14 text-center md:py-20">
          <h1 className="text-3xl font-bold leading-tight text-foreground md:text-5xl">
            Find poultry near you.
            <span className="mt-1 block text-primary">Buy from local farmers.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Broilers, eggs, turkey, layers and chicks — listed by farms around you, with clear prices and quantities.
          </p>
          <div className="mt-8">
            <SearchBar
              location={location}
              onLocationChange={setLocation}
              onSubmit={(q) => navigate({ to: "/marketplace", search: q ? { q } : {} })}
            />
          </div>
        </div>
      </section>

      {/* Popular categories */}
      <section className="mx-auto max-w-6xl px-4 pt-10">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-lg font-semibold">Popular near {city}</h2>
          <Link to="/marketplace" search={{}} className="text-sm font-medium text-primary hover:underline">
            Browse all
          </Link>
        </div>
        <div className="mt-4">
          <CategoryFilter categories={popularCategories(location)} />
        </div>
      </section>

      {/* Listings near you */}
      <section className="mx-auto max-w-6xl px-4 pt-10">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-lg font-semibold">Poultry available near you</h2>
          <Link to="/marketplace" search={{}} className="text-sm font-medium text-primary hover:underline">
            See all
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
          {nearListings.map((l) => (
            <ProductCard key={l.id} listing={l} />
          ))}
        </div>
      </section>

      {/* Farms near you */}
      <section className="mx-auto max-w-6xl px-4 pt-10">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-lg font-semibold">Farms near you</h2>
          <Link to="/farms" className="text-sm font-medium text-primary hover:underline">
            See all farms
          </Link>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {nearFarms.map((f) => (
            <FarmCard key={f.id} farm={f} />
          ))}
        </div>
      </section>

      {/* Post a request */}
      <section className="mx-auto max-w-6xl px-4 pt-12">
        <div className="rounded-md border border-border bg-card p-6 text-center md:p-10">
          <h2 className="text-xl font-semibold md:text-2xl">Looking for something specific?</h2>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">
            "I need 100 broilers for Saturday" — post a request and nearby farms will respond with offers.
          </p>
          <Button asChild size="lg" className="mt-5">
            <Link to="/requests">
              Post a request <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 pt-12">
        <h2 className="text-center text-xl font-semibold md:text-2xl">How PoultryLink works</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { icon: ShoppingBasket, t: "Buy", d: "Tell us what you need — search listings or post a request." },
            { icon: Search, t: "Find", d: "See nearby farms with live availability, prices and reviews." },
            { icon: MapPin, t: "Connect", d: "Contact the farmer directly and arrange pickup or delivery." },
          ].map((s, i) => (
            <div key={s.t} className="rounded-md border border-border bg-card p-5 text-center">
              <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground">
                <s.icon className="h-5 w-5" />
              </div>
              <p className="mt-3 font-semibold">
                {i + 1}. {s.t}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Are you a farmer?{" "}
          <Link to="/auth" search={{ mode: "signup", role: "farmer" }} className="font-medium text-primary hover:underline">
            List your birds
          </Link>{" "}
          and reach buyers near you.
        </p>
      </section>

      <SiteFooter />
    </div>
  );
}
