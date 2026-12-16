import { redirect } from "next/navigation";
import { OfferRideForm } from "@/components/offer-ride-form";
import { PageIntro } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Offer a ride" };

export default async function NewRidePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/rides/new");
  return <main className="shell pb-10"><PageIntro eyebrow="Make an empty seat useful" title="Offer a ride." body="Publish the journey you are already making. You choose who joins, and there is never a fare, booking fee or commission." /><OfferRideForm homeArea={user.homeArea} workArea={user.workArea} /></main>;
}
