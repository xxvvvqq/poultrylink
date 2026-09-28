import { createFileRoute } from "@tanstack/react-router";
import { InfoPage, meta } from "@/components/InfoPage";

export const Route = createFileRoute("/about")({
  head: () => meta("About PoultryLink", "PoultryLink connects local poultry farmers with buyers across Nigeria."),
  component: () => <InfoPage title="About PoultryLink"><p>PoultryLink connects local poultry farmers with buyers across Nigeria, so you can buy directly from the farm.</p></InfoPage>,
});
