import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/ui";

export function SiteFooter() {
  return <footer className="mt-24 bg-ink pb-24 pt-16 text-white sm:pb-8">
    <div className="shell">
      <div className="grid gap-12 border-b border-white/15 pb-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div><Logo light /><p className="mt-5 max-w-sm text-sm leading-6 text-white/55">Neighbours sharing the journeys they already make. Built for Vadodara, free for everyone, with no commissions and no surge anything.</p><div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-2 text-xs text-white/70"><span className="h-2 w-2 rounded-full bg-lime" />Vadodara, Gujarat · Pilot community</div></div>
        <div><p className="eyebrow mb-5 text-lime">Move together</p><div className="flex flex-col gap-3 text-sm text-white/65"><Link className="hover:text-white" href="/rides">Find a ride</Link><Link className="hover:text-white" href="/rides/new">Offer your empty seats</Link><Link className="hover:text-white" href="/register">Create an account</Link><Link className="hover:text-white" href="/dashboard">Ride dashboard</Link></div></div>
        <div><p className="eyebrow mb-5 text-lime">Good to know</p><div className="flex flex-col gap-3 text-sm text-white/65"><Link className="hover:text-white" href="/safety">Safety & privacy</Link><Link className="hover:text-white" href="/safety#community">Community guidelines</Link><a className="flex items-center gap-1 hover:text-white" href="mailto:safety@officebuddy.in">Safety support <ArrowUpRight size={13} /></a><span>All rides are ₹0. Always.</span></div></div>
      </div>
      <div className="flex flex-col gap-2 pt-6 text-[11px] text-white/40 sm:flex-row sm:items-center sm:justify-between"><p>© {new Date().getFullYear()} Office Buddy. Made for everyday Vadodara.</p><p>Approximate area matching only. We never track your live location.</p></div>
    </div>
  </footer>;
}
