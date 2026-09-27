import { createFileRoute, redirect, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getAccountState, homeFor } from "@/lib/account";
import { SiteHeader } from "@/components/SiteHeader";
import { expiryState } from "@/lib/listings";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/farmer/dashboard")({
  beforeLoad: async () => {
    const state = await getAccountState();
    if (homeFor(state) !== "/farmer/dashboard") throw redirect({ to: homeFor(state) });
    return { account: state! };
  },
  head: () => ({ meta: [{ title: "Farmer dashboard — PoultryLink" }] }),
  component: FarmerDashboard,
});

function FarmerDashboard() {
  const { account } = Route.useRouteContext();
  const { data: farm } = useQuery({
    queryKey: ["my-farm", account.user.id],
    queryFn: async () =>
      (await supabase.from("farms").select("*").eq("owner_id", account.user.id).maybeSingle())
        .data,
  });

  const { data: attention = 0 } = useQuery({
    queryKey: ["my-listings-attention", account.user.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("listings")
        .select("expires_at")
        .eq("owner_id", account.user.id)
        .eq("status", "active");
      return (data ?? []).filter((l) => expiryState(l) !== "ok").length;
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <p className="text-sm text-muted-foreground">
          Welcome, {account.profile?.full_name ?? "farmer"}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold">{farm?.name ?? "Your farm"}</h1>
          {farm && (
            <Badge variant="secondary">
              {farm.verification_status === "pending"
                ? "Verification pending"
                : farm.verification_status === "verified"
                  ? "Verified farm"
                  : "Not verified"}
            </Badge>
          )}
        </div>
        {farm && (
          <p className="mt-1 text-sm text-muted-foreground">
            {farm.location} · {farm.product_types.join(", ")}
          </p>
        )}
        {attention > 0 && (
          <Link to="/farmer/inventory" className="mt-6 block rounded-md border border-destructive/40 bg-destructive/5 p-4 text-sm">
            <strong>{attention} listing{attention > 1 ? "s are" : " is"} expired or expiring soon.</strong> Review your inventory to keep availability current →
          </Link>
        )}
        <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border md:grid-cols-4">
          {["Active listings", "Pending orders", "Buyer requests nearby", "New messages"].map(
            (l) => (
              <div key={l} className="bg-card p-4">
                <div className="text-2xl font-bold">0</div>
                <div className="text-xs text-muted-foreground">{l}</div>
              </div>
            ),
          )}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link to="/farmer/inventory" className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            Manage inventory
          </Link>
          <p className="text-sm text-muted-foreground">Orders and buyer requests are coming next.</p>
        </div>
      </main>
    </div>
  );
}
