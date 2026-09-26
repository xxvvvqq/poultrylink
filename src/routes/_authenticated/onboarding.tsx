import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { BUYER_TYPES, PRODUCT_TYPES, getAccountState, homeFor, type Role } from "@/lib/account";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({ meta: [{ title: "Set up your account — PoultryLink" }] }),
  component: Onboarding,
});

const FARMER_STEPS = ["Your details", "Farm", "Products", "Verification", "Finish"];
const BUYER_STEPS = ["Your details", "What you buy", "Finish"];

function Onboarding() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState<Role | null>(null);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [details, setDetails] = useState({ full_name: "", phone: "" });
  const [farm, setFarm] = useState({
    name: "",
    location: "",
    description: "",
    years_operating: "",
    product_types: [] as string[],
    business_reg_number: "",
    verification_note: "",
  });
  const [buyer, setBuyer] = useState({
    buyer_type: "",
    business_name: "",
    location: "",
    typical_needs: [] as string[],
  });

  useEffect(() => {
    (async () => {
      const state = await getAccountState();
      if (!state) { navigate({ to: "/auth" }); return; }
      if (state.role && state.profile?.onboarding_complete)
        { navigate({ to: homeFor(state), replace: true }); return; }
      setUserId(state.user.id);
      setRole(state.role);
      setDetails({
        full_name:
          state.profile?.full_name ?? (state.user.user_metadata?.["full_name"] as string) ?? "",
        phone: state.profile?.phone ?? "",
      });
      if (!state.role) {
        const intended = sessionStorage.getItem("pl_intended_role");
        if (intended === "farmer" || intended === "buyer") setRole(null);
      }
      setLoading(false);
    })();
  }, [navigate]);

  async function pickRole(r: "farmer" | "buyer") {
    setBusy(true);
    const { error } = await supabase.rpc("choose_role", { _role: r });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    sessionStorage.removeItem("pl_intended_role");
    setRole(r);
    setStep(0);
  }

  async function saveDetails() {
    const { error } = await supabase
      .from("profiles")
      .upsert({ id: userId, full_name: details.full_name, phone: details.phone });
    if (error) throw error;
  }

  async function saveFarm(finalStatus?: "pending") {
    const payload = {
      owner_id: userId,
      name: farm.name,
      location: farm.location,
      description: farm.description || null,
      years_operating: farm.years_operating ? Number(farm.years_operating) : null,
      product_types: farm.product_types,
      business_reg_number: farm.business_reg_number || null,
      verification_note: farm.verification_note || null,
      ...(finalStatus ? { verification_status: finalStatus } : {}),
    };
    const { error } = await supabase.from("farms").upsert(payload, { onConflict: "owner_id" });
    if (error) throw error;
  }

  async function complete() {
    const { error } = await supabase
      .from("profiles")
      .update({ onboarding_complete: true })
      .eq("id", userId);
    if (error) throw error;
    navigate({ to: role === "farmer" ? "/farmer/dashboard" : "/buyer/dashboard" });
  }

  async function next() {
    setBusy(true);
    try {
      if (role === "farmer") {
        if (step === 0) {
          if (!details.full_name || !details.phone) throw new Error("Name and phone are required");
          await saveDetails();
        }
        if (step === 1) {
          if (!farm.name || !farm.location) throw new Error("Farm name and location are required");
          await saveFarm();
        }
        if (step === 2) {
          if (!farm.product_types.length) throw new Error("Pick at least one product");
          await saveFarm();
        }
        if (step === 3) {
          const requested = !!(farm.business_reg_number || farm.verification_note);
          await saveFarm(requested ? "pending" : undefined);
        }
        if (step === 4) return await complete();
      } else {
        if (step === 0) {
          if (!details.full_name || !details.phone) throw new Error("Name and phone are required");
          await saveDetails();
        }
        if (step === 1) {
          if (!buyer.buyer_type || !buyer.location)
            throw new Error("Buyer type and location are required");
          const { error } = await supabase.from("buyer_profiles").upsert({
            user_id: userId,
            buyer_type: buyer.buyer_type,
            business_name: buyer.business_name || null,
            location: buyer.location,
            typical_needs: buyer.typical_needs,
          });
          if (error) throw error;
        }
        if (step === 2) return await complete();
      }
      setStep((s) => s + 1);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save");
    } finally {
      setBusy(false);
    }
  }

  if (loading)
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
      </div>
    );

  const steps = role === "farmer" ? FARMER_STEPS : BUYER_STEPS;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-xl px-4 py-8">
        {!role ? (
          <RolePicker busy={busy} onPick={pickRole} />
        ) : (
          <>
            <ol className="mb-6 flex gap-1">
              {steps.map((s, i) => (
                <li key={s} className="flex-1">
                  <div className={cn("h-1 rounded-full", i <= step ? "bg-primary" : "bg-border")} />
                  <span
                    className={cn(
                      "mt-1.5 hidden text-xs sm:block",
                      i === step ? "font-medium text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {s}
                  </span>
                </li>
              ))}
            </ol>
            <div className="rounded-md border border-border bg-card p-6">
              <p className="text-xs uppercase tracking-wide text-earth">
                {role === "farmer" ? "Farmer" : "Buyer"} · Step {step + 1} of {steps.length}
              </p>
              <h1 className="mb-5 mt-1 text-xl font-semibold">{steps[step]}</h1>

              {step === 0 && (
                <div className="space-y-4">
                  <F label="Full name">
                    <Input
                      value={details.full_name}
                      onChange={(e) => setDetails({ ...details, full_name: e.target.value })}
                    />
                  </F>
                  <F label="Phone number" hint="Buyers and farmers use this to reach you.">
                    <Input
                      type="tel"
                      value={details.phone}
                      onChange={(e) => setDetails({ ...details, phone: e.target.value })}
                    />
                  </F>
                </div>
              )}

              {role === "farmer" && step === 1 && (
                <div className="space-y-4">
                  <F label="Farm name">
                    <Input value={farm.name} onChange={(e) => setFarm({ ...farm, name: e.target.value })} />
                  </F>
                  <F label="Location" hint="Town or area, e.g. Ikorodu, Lagos">
                    <Input
                      value={farm.location}
                      onChange={(e) => setFarm({ ...farm, location: e.target.value })}
                    />
                  </F>
                  <F label="Years operating">
                    <Input
                      type="number"
                      min={0}
                      value={farm.years_operating}
                      onChange={(e) => setFarm({ ...farm, years_operating: e.target.value })}
                    />
                  </F>
                  <F label="About your farm">
                    <Textarea
                      rows={3}
                      value={farm.description}
                      onChange={(e) => setFarm({ ...farm, description: e.target.value })}
                    />
                  </F>
                </div>
              )}

              {role === "farmer" && step === 2 && (
                <>
                  <p className="mb-3 text-sm text-muted-foreground">What do you produce or sell?</p>
                  <Chips
                    options={PRODUCT_TYPES}
                    value={farm.product_types}
                    onChange={(v) => setFarm({ ...farm, product_types: v })}
                  />
                </>
              )}

              {role === "farmer" && step === 3 && (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Optional. Verified farms earn more buyer trust. Our team reviews what you
                    submit — you can skip and do this later.
                  </p>
                  <F label="Business registration number">
                    <Input
                      value={farm.business_reg_number}
                      onChange={(e) => setFarm({ ...farm, business_reg_number: e.target.value })}
                    />
                  </F>
                  <F label="Anything else we should know" hint="Vet certificates, association membership, etc.">
                    <Textarea
                      rows={3}
                      value={farm.verification_note}
                      onChange={(e) => setFarm({ ...farm, verification_note: e.target.value })}
                    />
                  </F>
                </div>
              )}

              {role === "farmer" && step === 4 && (
                <p className="text-sm text-muted-foreground">
                  Your farm profile for <strong className="text-foreground">{farm.name}</strong> is
                  ready. Next you'll be able to create your first listing from your dashboard.
                </p>
              )}

              {role === "buyer" && step === 1 && (
                <div className="space-y-4">
                  <F label="I'm buying as">
                    <Chips
                      single
                      options={BUYER_TYPES}
                      value={buyer.buyer_type ? [buyer.buyer_type] : []}
                      onChange={(v) => setBuyer({ ...buyer, buyer_type: v[0] ?? "" })}
                    />
                  </F>
                  {buyer.buyer_type && buyer.buyer_type !== "Household" && (
                    <F label="Business name">
                      <Input
                        value={buyer.business_name}
                        onChange={(e) => setBuyer({ ...buyer, business_name: e.target.value })}
                      />
                    </F>
                  )}
                  <F label="Your location" hint="We'll show farms near you.">
                    <Input
                      value={buyer.location}
                      onChange={(e) => setBuyer({ ...buyer, location: e.target.value })}
                    />
                  </F>
                  <F label="What do you usually buy?">
                    <Chips
                      options={PRODUCT_TYPES}
                      value={buyer.typical_needs}
                      onChange={(v) => setBuyer({ ...buyer, typical_needs: v })}
                    />
                  </F>
                </div>
              )}

              {role === "buyer" && step === 2 && (
                <p className="text-sm text-muted-foreground">
                  You're all set. From your dashboard you'll browse nearby farms and post requests
                  like "100 broilers for Saturday".
                </p>
              )}

              <div className="mt-6 flex justify-between">
                <Button
                  variant="ghost"
                  disabled={step === 0 || busy}
                  onClick={() => setStep((s) => s - 1)}
                >
                  Back
                </Button>
                <Button onClick={next} disabled={busy}>
                  {step === steps.length - 1
                    ? "Go to dashboard"
                    : role === "farmer" && step === 3 && !farm.business_reg_number && !farm.verification_note
                      ? "Skip for now"
                      : "Continue"}
                </Button>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function RolePicker({ busy, onPick }: { busy: boolean; onPick: (r: "farmer" | "buyer") => void }) {
  const intended =
    typeof window !== "undefined" ? sessionStorage.getItem("pl_intended_role") : null;
  const options = [
    { r: "farmer" as const, t: "I sell poultry", d: "List birds and eggs, and respond to buyer requests." },
    { r: "buyer" as const, t: "I buy poultry", d: "Find nearby farms and post what you need." },
  ];
  return (
    <div>
      <h1 className="text-2xl font-bold">How will you use PoultryLink?</h1>
      <p className="mt-1 text-sm text-muted-foreground">This can't be changed later.</p>
      <div className="mt-6 grid gap-3">
        {options.map((o) => (
          <button
            key={o.r}
            disabled={busy}
            onClick={() => onPick(o.r)}
            className={cn(
              "rounded-md border bg-card p-5 text-left transition-colors hover:border-primary",
              intended === o.r ? "border-primary" : "border-border",
            )}
          >
            <div className="font-semibold">{o.t}</div>
            <div className="mt-1 text-sm text-muted-foreground">{o.d}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function F({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function Chips({
  options,
  value,
  onChange,
  single,
}: {
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
  single?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button
            type="button"
            key={o}
            onClick={() =>
              onChange(single ? [o] : on ? value.filter((x) => x !== o) : [...value, o])
            }
            className={cn(
              "rounded-sm border px-3 py-1.5 text-sm",
              on
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background hover:border-primary",
            )}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}
