import { createFileRoute } from "@tanstack/react-router";
import { InfoPage, meta } from "@/components/InfoPage";

export const Route = createFileRoute("/contact")({
  head: () => meta("Contact", "Get in touch with the PoultryLink team."),
  component: () => <InfoPage title="Contact"><p>Questions or feedback? Email hello@poultrylink.ng.</p></InfoPage>,
});
