import { Suspense } from "react";
import { MemberProfile } from "@/components/member-profile";
import { SiteFooter } from "@/components/site-footer";

export const metadata = { title: "Community member" };
export default function MemberPage(){return <><Suspense fallback={<main className="shell py-14"><div className="card skeleton h-96"/></main>}><MemberProfile/></Suspense><SiteFooter/></>}
