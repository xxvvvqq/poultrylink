import { Link } from "@tanstack/react-router";
import { BadgeCheck, Heart, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AVAILABILITY_LABEL,
  categoryImage,
  formatDistance,
  formatNaira,
  type ListingWithFarm,
} from "@/lib/marketplace";
import { toggleSaved, useSavedIds } from "@/lib/saved";
import { cn } from "@/lib/utils";

export function SaveButton({ id, className, withLabel = true }: { id: string; className?: string; withLabel?: boolean }) {
  const saved = useSavedIds().includes(id);
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-pressed={saved}
      className={className}
      onClick={() => {
        const now = toggleSaved(id);
        toast.success(now ? "Saved to your list" : "Removed from saved");
      }}
    >
      <Heart className={cn("h-4 w-4", saved && "fill-primary text-primary")} />
      {withLabel && (saved ? "Saved" : "Save")}
    </Button>
  );
}

export function AvailabilityTag({ a }: { a: ListingWithFarm["availability"] }) {
  return (
    <span
      className={cn(
        "rounded-sm px-1.5 py-0.5 text-xs font-medium",
        a === "available" && "bg-accent text-accent-foreground",
        a === "limited" && "bg-secondary text-earth",
        a === "preorder" && "bg-muted text-muted-foreground",
      )}
    >
      {AVAILABILITY_LABEL[a]}
    </span>
  );
}

export function VerifiedMark({ verified }: { verified: boolean }) {
  if (!verified) return <span className="text-xs text-muted-foreground">Not yet verified</span>;
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
      <BadgeCheck className="h-3.5 w-3.5" /> Verified
    </span>
  );
}

export function ProductCard({ listing, layout = "grid" }: { listing: ListingWithFarm; layout?: "grid" | "row" }) {
  const l = listing;
  return (
    <article
      className={cn(
        "flex overflow-hidden rounded-md border border-border bg-card",
        layout === "grid" ? "flex-col" : "flex-row",
      )}
    >
      <Link
        to="/products/$id"
        params={{ id: l.id }}
        className={cn("block shrink-0 bg-muted", layout === "grid" ? "aspect-[4/3]" : "w-32 sm:w-44")}
      >
        <img
          src={categoryImage(l.category)}
          alt={l.name}
          loading="lazy"
          width={1024}
          height={768}
          className="h-full w-full object-cover"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col p-3">
        <div className="flex items-start justify-between gap-2">
          <Link to="/products/$id" params={{ id: l.id }} className="font-semibold leading-snug hover:underline">
            {l.name}
          </Link>
          <AvailabilityTag a={l.availability} />
        </div>
        <p className="mt-1 text-lg font-bold text-foreground">
          {formatNaira(l.price)} <span className="text-sm font-normal text-muted-foreground">/ {l.unit}</span>
        </p>
        <p className="text-sm text-foreground">
          <strong>{l.quantity.toLocaleString()}</strong> {l.quantityUnit} available
        </p>
        <div className="mt-2 space-y-0.5 text-sm">
          <div className="flex flex-wrap items-center gap-x-2">
            <Link to="/farms/$id" params={{ id: l.farm.id }} className="truncate text-muted-foreground hover:text-foreground hover:underline">
              {l.farm.name}
            </Link>
            <VerifiedMark verified={l.farm.verified} />
          </div>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" /> {l.farm.location} · {formatDistance(l.farm.distanceKm)}
          </p>
        </div>
        <div className="mt-auto flex gap-2 pt-3">
          <Button asChild size="sm" className="flex-1">
            <Link to="/products/$id" params={{ id: l.id }}>View listing</Link>
          </Button>
          <SaveButton id={l.id} />
        </div>
      </div>
    </article>
  );
}
