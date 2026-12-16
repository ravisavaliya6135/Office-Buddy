import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Dashboard } from "@/components/dashboard";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Your ride dashboard" };

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");
  return <Suspense fallback={<main className="shell py-16"><div className="card skeleton h-[600px]" /></main>}><Dashboard /></Suspense>;
}
