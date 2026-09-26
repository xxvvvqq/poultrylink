import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import hero from "@/assets/farm-hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PoultryLink — Buy and sell poultry locally" },
      {
        name: "description",
        content:
          "PoultryLink connects poultry farmers with nearby buyers. List broilers, eggs and more, or post what you need and let local farms respond.",
      },
      { property: "og:title", content: "PoultryLink — Buy and sell poultry locally" },
      {
        property: "og:description",
        content: "Local poultry supply and demand, matched. For farmers and buyers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-2 md:py-16">
        <div className="flex flex-col justify-center">
          <p className="text-sm font-medium text-earth">Local poultry marketplace</p>
          <h1 className="mt-2 text-3xl font-bold leading-tight text-foreground md:text-4xl">
            Find poultry near you. Or find buyers for your birds.
          </h1>
          <p className="mt-4 text-muted-foreground">
            Farmers list what they have. Buyers post what they need — "100 broilers for
            Saturday" — and nearby farms respond. Direct, no middlemen.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/auth" search={{ mode: "signup", role: "farmer" }}>
                I'm a farmer
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/auth" search={{ mode: "signup", role: "buyer" }}>
                I'm buying poultry
              </Link>
            </Button>
          </div>
        </div>
        <img
          src={hero}
          alt="Farmer holding a tray of eggs in a poultry house"
          width={1280}
          height={960}
          className="aspect-[4/3] w-full rounded-md object-cover"
        />
      </section>
      <section className="border-t border-border bg-card">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 md:grid-cols-2">
          <div>
            <h2 className="text-lg font-semibold">For farmers</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>List broilers, layers, eggs, turkeys, chicks and more</li>
              <li>See buyer requests from your area and respond</li>
              <li>Manage orders and talk to buyers in one place</li>
            </ul>
          </div>
          <div>
            <h2 className="text-lg font-semibold">For buyers</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>Browse nearby farms with clear prices and quantities</li>
              <li>Post a request and let farmers come to you</li>
              <li>Buy in bulk for restaurants, events or your shop</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
