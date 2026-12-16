import { Suspense } from "react";
import { RideSearch } from "@/components/ride-search";
import { SiteFooter } from "@/components/site-footer";

export const metadata = { title: "Find a ride in Vadodara" };

export default function RidesPage() {
  return <><Suspense fallback={<div className="shell py-20"><div className="card skeleton h-80" /></div>}><RideSearch /></Suspense><SiteFooter /></>;
}
