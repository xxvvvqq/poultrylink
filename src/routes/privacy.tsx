import { createFileRoute } from "@tanstack/react-router";
import { InfoPage, meta } from "@/components/InfoPage";

export const Route = createFileRoute("/privacy")({
  head: () => meta("Privacy", "How PoultryLink handles your information."),
  component: () => <InfoPage title="Privacy"><p>We only use your details to run your account and connect you with farmers or buyers. We never sell your data.</p></InfoPage>,
});
