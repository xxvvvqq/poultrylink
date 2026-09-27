import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { getAccountState, homeFor, PRODUCT_TYPES } from "@/lib/account";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

type Listing = Tables<"listings">;
const UNITS = ["birds", "crates", "trays", "kg", "pieces"];
const STATUS_LABEL: Record<string, string> = {
  active: "Available",
  paused: "Paused",
  sold_out: "Sold out",
};

export const Route = createFileRoute("/_authenticated/farmer/inventory")({
  beforeLoad: async () => {
    const state = await getAccountState();
    if (homeFor(state) !== "/farmer/dashboard") throw redirect({ to: homeFor(state) });
    return { account: state! };
  },
  head: () => ({
    meta: [
      { title: "Inventory — PoultryLink" },
      { name: "description", content: "Manage your poultry stock and listings." },
    ],
  }),
  component: Inventory,
});

const empty = {
  product_type: PRODUCT_TYPES[0] ?? "Broilers",
  title: "",
  description: "",
  quantity: "0",
  unit: "birds",
  price: "",
  available_from: "",
  expires_at: "",
  status: "active",
};

function Inventory() {
  const { account } = Route.useRouteContext();
  const uid = account.user.id;
  const qc = useQueryClient();
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [form, setForm] = useState(empty);
  const [filter, setFilter] = useState("all");

  const { data: farm } = useQuery({
    queryKey: ["my-farm", uid],
    queryFn: async () =>
      (await supabase.from("farms").select("id").eq("owner_id", uid).maybeSingle()).data,
  });
  const { data: listings = [] } = useQuery({
    queryKey: ["my-listings", uid],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("listings")
        .select("*")
        .eq("owner_id", uid)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["my-listings", uid] });

  const save = useMutation({
    mutationFn: async () => {
      if (!farm) throw new Error("Set up your farm first");
      if (!form.title.trim()) throw new Error("Add a title");
      const payload = {
        product_type: form.product_type,
        title: form.title.trim(),
        description: form.description || null,
        quantity: Math.max(0, parseInt(form.quantity) || 0),
        unit: form.unit,
        price: form.price ? Number(form.price) : null,
        available_from: form.available_from || null,
        expires_at: form.expires_at || null,
        status: form.status,
      };
      const res =
        editing === "new"
          ? await supabase.from("listings").insert({ ...payload, owner_id: uid, farm_id: farm.id })
          : await supabase.from("listings").update(payload).eq("id", editing!);
      if (res.error) throw res.error;
    },
    onSuccess: () => {
      toast.success("Saved");
      setEditing(null);
      refresh();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const quick = useMutation({
    mutationFn: async (p: { id: string; patch: Partial<Listing> }) => {
      const { error } = await supabase.from("listings").update(p.patch).eq("id", p.id);
      if (error) throw error;
    },
    onSuccess: refresh,
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("listings").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: refresh,
  });

  function openEdit(l?: Listing) {
    setEditing(l ? l.id : "new");
    setForm(
      l
        ? {
            product_type: l.product_type,
            title: l.title,
            description: l.description ?? "",
            quantity: String(l.quantity),
            unit: l.unit,
            price: l.price != null ? String(l.price) : "",
            available_from: l.available_from ?? "",
            expires_at: l.expires_at ?? "",
            status: l.status,
          }
        : { ...empty, expires_at: addDays(14) },
    );
  }

  const needsAttention = listings.filter((l) => l.status === "active" && expiryState(l) !== "ok");
  const byType = PRODUCT_TYPES.map((t) => ({
    t,
    qty: listings
      .filter((l) => l.product_type === t && l.status === "active")
      .reduce((s, l) => s + l.quantity, 0),
  })).filter((x) => x.qty > 0);
  const shown = filter === "all" ? listings : listings.filter((l) => l.status === filter);
  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) =>
    setForm({ ...form, [k]: e.target.value });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Link to="/farmer/dashboard" className="text-sm text-muted-foreground hover:underline">
          ← Dashboard
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">Inventory</h1>
          <Button onClick={() => openEdit()}>Add stock</Button>
        </div>

        {needsAttention.length > 0 && (
          <div className="mt-4 rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm">
            <strong>{needsAttention.length} listing{needsAttention.length > 1 ? "s" : ""} need{needsAttention.length > 1 ? "" : "s"} checking.</strong>{" "}
            Confirm stock is still available or update quantities so buyers see accurate availability. Expired listings are hidden from buyers.
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border md:grid-cols-4">
          <Stat n={listings.filter((l) => l.status === "active").length} l="Active listings" />
          <Stat n={listings.filter((l) => l.status === "paused").length} l="Paused" />
          <Stat n={listings.filter((l) => l.status === "sold_out").length} l="Sold out" />
          <Stat n={byType.length} l="Product types in stock" />
        </div>
        {byType.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {byType.map((x) => (
              <Badge key={x.t} variant="secondary">
                {x.t}: {x.qty.toLocaleString()}
              </Badge>
            ))}
          </div>
        )}

        {editing && (
          <div className="mt-6 rounded-md border border-border bg-card p-4">
            <h2 className="font-semibold">{editing === "new" ? "New stock" : "Edit stock"}</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Field label="Product type">
                <select className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm" value={form.product_type} onChange={set("product_type")}>
                  {PRODUCT_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Title">
                <Input value={form.title} onChange={set("title")} placeholder="e.g. 8-week broilers, 2.5kg avg" />
              </Field>
              <Field label="Quantity">
                <div className="flex gap-2">
                  <Input type="number" min={0} value={form.quantity} onChange={set("quantity")} />
                  <select className="h-9 rounded-md border border-input bg-background px-2 text-sm" value={form.unit} onChange={set("unit")}>
                    {UNITS.map((u) => <option key={u}>{u}</option>)}
                  </select>
                </div>
              </Field>
              <Field label="Price per unit (optional)">
                <Input type="number" min={0} step="0.01" value={form.price} onChange={set("price")} />
              </Field>
              <Field label="Available from">
                <Input type="date" value={form.available_from} onChange={set("available_from")} />
              </Field>
              <Field label="Listing expires on">
                <Input type="date" value={form.expires_at} onChange={set("expires_at")} />
              </Field>
              <Field label="Availability">
                <select className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm" value={form.status} onChange={set("status")}>
                  {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </Field>
              <div className="md:col-span-2">
                <Field label="Notes">
                  <Textarea value={form.description} onChange={set("description")} />
                </Field>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Button onClick={() => save.mutate()} disabled={save.isPending}>Save</Button>
              <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
            </div>
          </div>
        )}

        <div className="mt-6 flex gap-2">
          {["all", "active", "paused", "sold_out"].map((f) => (
            <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)}>
              {f === "all" ? "All" : STATUS_LABEL[f]}
            </Button>
          ))}
        </div>

        <div className="mt-4 overflow-hidden rounded-md border border-border">
          {shown.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">No stock here yet.</p>
          ) : (
            shown.map((l) => (
              <div key={l.id} className="flex flex-wrap items-center gap-3 border-b border-border bg-card p-4 last:border-0">
                <div className="min-w-48 flex-1">
                  <div className="font-medium">{l.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {l.product_type}
                    {l.price != null && ` · ₦${Number(l.price).toLocaleString()} / ${l.unit}`}
                    {l.available_from && ` · from ${l.available_from}`}
                    {l.expires_at && ` · expires ${l.expires_at}`}
                  </div>
                  <div>
                    {l.status === "active" && expiryState(l) === "expired" && (
                      <Badge variant="destructive" className="mt-1">Expired — hidden from buyers</Badge>
                    )}
                    {l.status === "active" && expiryState(l) === "soon" && (
                      <Badge variant="outline" className="mt-1">Expires soon</Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="outline" onClick={() => quick.mutate({ id: l.id, patch: { quantity: Math.max(0, l.quantity - 1) } })}>−</Button>
                  <span className="w-20 text-center text-sm font-semibold">{l.quantity} {l.unit}</span>
                  <Button size="sm" variant="outline" onClick={() => quick.mutate({ id: l.id, patch: { quantity: l.quantity + 1, ...(l.status === "sold_out" ? { status: "active" } : {}) } })}>+</Button>
                </div>
                <Badge variant={l.status === "active" ? "default" : "secondary"}>{STATUS_LABEL[l.status]}</Badge>
                <div className="flex gap-1">
                  {l.status !== "sold_out" && (
                    <Button size="sm" variant="ghost" onClick={() => quick.mutate({ id: l.id, patch: { status: l.status === "active" ? "paused" : "active" } })}>
                      {l.status === "active" ? "Pause" : "Resume"}
                    </Button>
                  )}
                  {l.status === "active" && expiryState(l) !== "ok" && (
                    <Button size="sm" variant="outline" onClick={() => quick.mutate({ id: l.id, patch: { expires_at: addDays(14) } })}>Still available +14 days</Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={() => openEdit(l)}>Edit</Button>
                  <Button size="sm" variant="ghost" onClick={() => confirm("Delete this listing?") && remove.mutate(l.id)}>Delete</Button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

function Stat({ n, l }: { n: number; l: string }) {
  return (
    <div className="bg-card p-4">
      <div className="text-2xl font-bold">{n}</div>
      <div className="text-xs text-muted-foreground">{l}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

export function addDays(n: number) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

export function expiryState(l: { expires_at: string | null }): "ok" | "soon" | "expired" {
  if (!l.expires_at) return "ok";
  const today = addDays(0);
  if (l.expires_at < today) return "expired";
  if (l.expires_at <= addDays(3)) return "soon";
  return "ok";
}
