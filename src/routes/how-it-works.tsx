import { createFileRoute } from "@tanstack/react-router";
import { InfoPage, meta } from "@/components/InfoPage";
import { HowItWorks } from "@/components/SiteFooter";
export const Route = createFileRoute("/how-it-works")({
  head: () => meta("How PoultryLink works", "How buying and selling poultry works on PoultryLink."),
  component: () => <InfoPage title="How PoultryLink works"><HowItWorks /></InfoPage>,
});
