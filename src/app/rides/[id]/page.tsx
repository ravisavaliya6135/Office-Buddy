import { Suspense } from "react";
import { RideDetail } from "@/components/ride-detail";
import { SiteFooter } from "@/components/site-footer";

export const metadata = { title: "Ride details" };

export default function RidePage() {
  return <><Suspense fallback={<main className="shell py-16"><div className="card skeleton h-[500px]" /></main>}><RideDetail /></Suspense><SiteFooter /></>;
}
