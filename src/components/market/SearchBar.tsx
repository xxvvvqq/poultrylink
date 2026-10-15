import { useState } from "react";
import { MapPin, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIES, LOCATIONS, type Category } from "@/lib/marketplace";
import { cn } from "@/lib/utils";

export function LocationSelector({ value, onChange, className }: { value: string; onChange: (v: string) => void; className?: string }) {
  // Radix fires a stray change with an empty value during hydration; ignore it.
  return (
    <Select value={value} onValueChange={(v) => { if (v) onChange(v); }}>
      <SelectTrigger className={cn("h-11 bg-card", className)} aria-label="Location">
        <MapPin className="h-4 w-4 text-muted-foreground" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {LOCATIONS.map((l) => (
          <SelectItem key={l} value={l}>{l}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function SearchBar({
  initialQuery = "",
  location,
  onLocationChange,
  onSubmit,
  placeholder = "Search eggs, broilers, turkey, chicks...",
  submitLabel = "Search poultry",
  children,
}: {
  initialQuery?: string;
  location: string;
  onLocationChange: (v: string) => void;
  onSubmit: (q: string) => void;
  placeholder?: string;
  submitLabel?: string;
  children?: React.ReactNode;
}) {
  const [q, setQ] = useState(initialQuery);
  return (
    <form
      role="search"
      className="flex flex-col gap-2 md:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(q);
      }}
    >
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={placeholder}
          aria-label="Search poultry"
          className="h-11 bg-card pl-9"
        />
      </div>
      <LocationSelector value={location} onChange={onLocationChange} className="md:w-52" />
      <Button type="submit" className="h-11">{submitLabel}</Button>
      {children}
    </form>
  );
}

export function CategoryFilter({ active, onSelect, categories }: { active?: Category; onSelect?: (c?: Category) => void; categories?: readonly Category[] }) {
  const list = categories ? CATEGORIES.filter((c) => categories.includes(c.slug)) : CATEGORIES;
  const base = "inline-flex shrink-0 items-center gap-2 rounded-md border px-2 py-1.5 text-sm font-medium";
  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
      {list.map((c) => {
        const isActive = active === c.slug;
        const cls = cn(base, isActive ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary");
        const inner = (
          <>
            <img src={c.image} alt="" width={1024} height={768} loading="lazy" className="h-7 w-7 rounded-sm object-cover" />
            {c.label}
          </>
        );
        return onSelect ? (
          <button key={c.slug} type="button" className={cls} aria-pressed={isActive} onClick={() => onSelect(isActive ? undefined : c.slug)}>
            {inner}
          </button>
        ) : (
          <Link key={c.slug} to="/marketplace" search={{ category: c.slug }} className={cls}>
            {inner}
          </Link>
        );
      })}
    </div>
  );
}
