import { redirect } from "next/navigation";

export default function LegacyFlightStatusRedirectPage() {
  redirect("/flights/status");
}
