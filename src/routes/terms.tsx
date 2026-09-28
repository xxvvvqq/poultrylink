import { createFileRoute } from "@tanstack/react-router";
import { InfoPage, meta } from "@/components/InfoPage";

export const Route = createFileRoute("/terms")({
  head: () => meta("Terms of use", "Terms for using PoultryLink."),
  component: () => <InfoPage title="Terms of use"><p>Buyers and farmers arrange sales directly. Confirm price, quantity and bird health with the farmer before paying.</p></InfoPage>,
});
