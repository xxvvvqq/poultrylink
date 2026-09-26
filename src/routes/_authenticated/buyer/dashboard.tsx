import { createFileRoute, redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getAccountState, homeFor } from "@/lib/account";
import { SiteHeader } from "@/components/SiteHeader";

export const Route = createFileRoute("/_authenticated/buyer/dashboard")({
  beforeLoad: async () => {
    const state = await getAccountState();
    if (homeFor(state) !== "/buyer/dashboard") throw redirect({ to: homeFor(state) });
    return { account: state! };
  },
  head: () => ({ meta: [{ title: "Buyer dashboard — PoultryLink" }] }),
  component: BuyerDashboard,
});

function BuyerDashboard() {
  const { account } = Route.useRouteContext();
  const { data: buyer } = useQuery({
    queryKey: ["my-buyer", account.user.id],
    queryFn: async () =>
      (
        await supabase
          .from("buyer_profiles")
          .select("*")
          .eq("user_id", account.user.id)
          .maybeSingle()
      ).data,
  });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <p className="text-sm text-muted-foreground">Welcome back</p>
        <h1 className="text-2xl font-bold">
          {buyer?.business_name || account.profile?.full_name || "Buyer"}
        </h1>
        {buyer && (
          <p className="mt-1 text-sm text-muted-foreground">
            {buyer.buyer_type} · {buyer.location}
            {buyer.typical_needs.length > 0 && ` · Usually buys ${buyer.typical_needs.join(", ")}`}
          </p>
        )}
        <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border md:grid-cols-4">
          {["Open requests", "Farmer responses", "Active orders", "Saved farms"].map((l) => (
            <div key={l} className="bg-card p-4">
              <div className="text-2xl font-bold">0</div>
              <div className="text-xs text-muted-foreground">{l}</div>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          Browsing the marketplace and posting requests are coming next.
        </p>
      </main>
    </div>
  );
}
