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
