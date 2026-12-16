import { Suspense } from "react";
import Link from "next/link";
import { CalendarCheck, MessageCircle, ShieldCheck } from "lucide-react";
import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Log in" };

export default function LoginPage() {
  return <main className="shell grid min-h-[calc(100svh-72px)] items-center gap-12 py-12 lg:grid-cols-[1fr_540px] lg:py-20">
    <div className="hidden lg:block"><div className="relative max-w-lg overflow-hidden rounded-[36px] bg-forest p-10 text-white">
      <div className="grid-paper absolute inset-0 opacity-20" /><div className="relative"><p className="eyebrow text-lime">Your everyday network</p><h2 className="display mt-6 text-5xl">A familiar face.<br />A lighter road.</h2><p className="mt-5 max-w-sm text-sm leading-6 text-white/60">Pick up where you left off — confirm a seat, coordinate a pickup, or make your empty passenger seat useful.</p>
      <div className="mt-12 space-y-4">{[[CalendarCheck,"Confirmed bookings","Acceptance instantly reserves the requested seats."],[MessageCircle,"Private coordination","Chat and WhatsApp open only after confirmation."],[ShieldCheck,"You stay in control","Cancel, report, or choose who joins your ride."]].map(([Icon,title,body])=>{const I=Icon as typeof CalendarCheck;return <div key={title as string} className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-4"><I className="mt-1 shrink-0 text-lime" size={20}/><div><p className="text-sm font-bold">{title as string}</p><p className="mt-1 text-xs leading-5 text-white/50">{body as string}</p></div></div>})}</div></div>
      <Link href="/safety" className="relative mt-8 inline-block text-xs text-white/60 underline underline-offset-4">Read our safety and privacy approach</Link>
    </div></div>
    <div className="flex justify-center"><Suspense fallback={<div className="card h-96 w-full max-w-[540px] skeleton" />}><AuthForm mode="login" showDemo={process.env.SEED_DEMO_DATA !== "false"} /></Suspense></div>
  </main>;
}
