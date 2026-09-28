import { createFileRoute } from "@tanstack/react-router";
import { InfoPage, meta } from "@/components/InfoPage";
import { Link } from "@tanstack/react-router";
export const Route = createFileRoute("/requests")({
  head: () => meta("Buyer requests", "Tell nearby farmers what poultry you need."),
  component: () => <InfoPage title="Buyer requests"><p>Posting requests like "Need 100 broilers in Ilorin by Saturday" is coming soon. Create a buyer account now and you will be able to post as soon as it opens.</p><Link to="/auth" search={{ mode: "signup", role: "buyer" }} className="inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Create a buyer account</Link></InfoPage>,
});
