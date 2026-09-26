import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { getAccountState, homeFor } from "@/lib/account";
import { Logo } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const search = z.object({
  mode: z.enum(["signin", "signup"]).optional(),
  role: z.enum(["farmer", "buyer"]).optional(),
});

export const Route = createFileRoute("/auth")({
  validateSearch: search,
  head: () => ({
    meta: [
      { title: "Sign in or join — PoultryLink" },
      { name: "description", content: "Sign in to PoultryLink or create a farmer or buyer account." },
      { property: "og:title", content: "Sign in or join — PoultryLink" },
      { property: "og:description", content: "Create your farmer or buyer account on PoultryLink." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { mode: initialMode, role } = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">(initialMode ?? "signin");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "" });
  const navigate = useNavigate();

  useEffect(() => {
    if (role) sessionStorage.setItem("pl_intended_role", role);
  }, [role]);

  useEffect(() => {
    const go = async () => {
      const state = await getAccountState();
      if (state) navigate({ to: homeFor(state), replace: true });
    };
    go();
    const { data } = supabase.auth.onAuthStateChange((e) => {
      if (e === "SIGNED_IN") go();
    });
    return () => data.subscription.unsubscribe();
  }, [navigate]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: form.email,
          password: form.password,
          options: {
            emailRedirectTo: window.location.origin + "/auth",
            data: { full_name: form.name, phone: form.phone },
          },
        });
        if (error) throw error;
        if (!data.session) setSent(true);
      } else if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: form.email,
          password: form.password,
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(form.email, {
          redirectTo: window.location.origin + "/reset-password",
        });
        if (error) throw error;
        toast.success("Check your email for a reset link.");
        setMode("signin");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin + "/auth",
    });
    if (result.error) toast.error("Google sign-in failed. Please try again.");
  }

  return (
    <div className="grid min-h-screen place-items-center bg-background px-4 py-10">
      <div className="w-full max-w-sm">
        <Logo />
        {sent ? (
          <div className="mt-8 rounded-md border border-border bg-card p-6">
            <h1 className="text-xl font-semibold">Check your email</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              We sent a confirmation link to <strong>{form.email}</strong>. Open it to finish
              creating your account.
            </p>
          </div>
        ) : (
          <div className="mt-8 rounded-md border border-border bg-card p-6">
            <h1 className="text-xl font-semibold">
              {mode === "signup"
                ? role === "farmer"
                  ? "Create your farmer account"
                  : role === "buyer"
                    ? "Create your buyer account"
                    : "Join PoultryLink"
                : mode === "forgot"
                  ? "Reset your password"
                  : "Sign in"}
            </h1>
            <form onSubmit={submit} className="mt-5 space-y-4">
              {mode === "signup" && (
                <>
                  <Field label="Full name">
                    <Input required value={form.name} onChange={set("name")} />
                  </Field>
                  <Field label="Phone number">
                    <Input type="tel" required value={form.phone} onChange={set("phone")} />
                  </Field>
                </>
              )}
              <Field label="Email">
                <Input type="email" required value={form.email} onChange={set("email")} />
              </Field>
              {mode !== "forgot" && (
                <Field label="Password">
                  <Input
                    type="password"
                    required
                    minLength={8}
                    value={form.password}
                    onChange={set("password")}
                  />
                </Field>
              )}
              <Button type="submit" className="w-full" disabled={busy}>
                {busy
                  ? "Please wait…"
                  : mode === "signup"
                    ? "Create account"
                    : mode === "forgot"
                      ? "Send reset link"
                      : "Sign in"}
              </Button>
            </form>
            {mode !== "forgot" && (
              <>
                <div className="my-4 text-center text-xs text-muted-foreground">or</div>
                <Button variant="outline" className="w-full" onClick={google}>
                  Continue with Google
                </Button>
              </>
            )}
            <div className="mt-5 space-y-1 text-center text-sm text-muted-foreground">
              {mode === "signin" ? (
                <>
                  <p>
                    New here?{" "}
                    <button className="font-medium text-primary" onClick={() => setMode("signup")}>
                      Create an account
                    </button>
                  </p>
                  <button className="text-xs underline" onClick={() => setMode("forgot")}>
                    Forgot password?
                  </button>
                </>
              ) : (
                <p>
                  Already have an account?{" "}
                  <button className="font-medium text-primary" onClick={() => setMode("signin")}>
                    Sign in
                  </button>
                </p>
              )}
            </div>
          </div>
        )}
        <p className="mt-4 text-center text-xs text-muted-foreground">
          <Link to="/">Back to home</Link>
        </p>
      </div>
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
