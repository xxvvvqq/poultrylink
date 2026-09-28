import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export function InfoPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-bold">{title}</h1>
        <div className="mt-4 space-y-3 text-muted-foreground">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
}

export const meta = (title: string, description: string) => ({
  meta: [
    { title: `${title} — PoultryLink` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} — PoultryLink` },
    { property: "og:description", content: description },
  ],
});
