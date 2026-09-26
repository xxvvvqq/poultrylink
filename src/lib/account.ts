import { supabase } from "@/integrations/supabase/client";

export type Role = "farmer" | "buyer" | "admin";

export async function getAccountState() {
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return null;
  const [{ data: roles }, { data: profile }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", user.id),
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
  ]);
  const roleList = (roles ?? []).map((r) => r.role as Role);
  const role: Role | null = roleList.includes("admin")
    ? "admin"
    : roleList.includes("farmer")
      ? "farmer"
      : roleList.includes("buyer")
        ? "buyer"
        : null;
  return { user, role, profile };
}

export function homeFor(state: Awaited<ReturnType<typeof getAccountState>>) {
  if (!state) return "/auth" as const;
  if (!state.role || !state.profile?.onboarding_complete) return "/onboarding" as const;
  if (state.role === "farmer") return "/farmer/dashboard" as const;
  return "/buyer/dashboard" as const;
}

export const PRODUCT_TYPES = [
  "Broilers",
  "Layers",
  "Eggs",
  "Turkey",
  "Cockerels",
  "Chicks",
  "Processed Chicken",
];

export const BUYER_TYPES = [
  "Household",
  "Restaurant",
  "Hotel",
  "Caterer",
  "Food vendor",
  "Retailer",
  "Event planner",
  "Other farmer",
];
