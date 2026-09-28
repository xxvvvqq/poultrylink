import { Link } from "@tanstack/react-router";
import { MapPin, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { farmListings, formatDistance, type Farm } from "@/lib/marketplace";
import { VerifiedMark } from "./ProductCard";

export function FarmCard({ farm }: { farm: Farm }) {
  const count = farmListings(farm.id).length;
  return (
    <article className="flex overflow-hidden rounded-md border border-border bg-card">
      <img src={farm.image} alt={farm.name} loading="lazy" width={1024} height={768} className="w-28 shrink-0 object-cover" />
      <div className="flex min-w-0 flex-1 flex-col p-3">
        <Link to="/farms/$id" params={{ id: farm.id }} className="font-semibold hover:underline">
          {farm.name}
        </Link>
        <VerifiedMark verified={farm.verified} />
        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" /> {farm.location} · {formatDistance(farm.distanceKm)}
        </p>
        <p className="mt-1 flex items-center gap-1 text-sm">
          <Star className="h-3.5 w-3.5 fill-earth text-earth" /> {farm.rating.toFixed(1)}
          <span className="text-muted-foreground">· {count} listings available</span>
        </p>
        <Button asChild size="sm" variant="outline" className="mt-2 self-start">
          <Link to="/farms/$id" params={{ id: farm.id }}>View farm</Link>
        </Button>
      </div>
    </article>
  );
}
