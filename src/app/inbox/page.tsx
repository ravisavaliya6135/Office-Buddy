import { Suspense } from "react";
import { redirect } from "next/navigation";
import { InboxView } from "@/components/inbox-view";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Ride messages" };

export default async function InboxPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/inbox");
  return <Suspense fallback={<main className="shell py-12"><div className="card skeleton h-[650px]" /></main>}><InboxView userId={user.id} /></Suspense>;
}
