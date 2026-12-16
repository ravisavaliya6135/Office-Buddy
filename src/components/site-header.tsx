"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Bell, ChevronDown, CircleUserRound, LayoutDashboard, LogOut, Menu, MessageCircle, Plus, Search, X } from "lucide-react";
import { Avatar, Logo } from "@/components/ui";
import { cn } from "@/lib/utils";

type HeaderUser = { firstName: string; lastName: string; avatarColor: string } | null;

export function SiteHeader({ user }: { user: HeaderUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [profile, setProfile] = useState(false);
  const [busy, setBusy] = useState(false);
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    if (!user) return;
    let active = true;
    fetch("/api/notifications", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => { if (active && data && typeof data.unread === "number") setUnread(data.unread); })
      .catch(() => {});
    return () => { active = false; };
  }, [user, pathname]);
  const links = [{ href: "/rides", label: "Find a ride" }, { href: "/rides/new", label: "Offer a ride" }, { href: "/safety", label: "Safety" }];
  async function logout() {
    setBusy(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/"); router.refresh();
  }
  return <>
    <header className="glass sticky top-0 z-40 border-b border-ink/10">
      <div className="shell flex h-[72px] items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {links.map((link) => <Link key={link.href} href={link.href} className={cn("rounded-full px-4 py-2 text-[13px] font-semibold transition-colors", pathname === link.href ? "bg-ink text-white" : "text-ink/65 hover:bg-ink/5 hover:text-ink")}>{link.label}</Link>)}
        </nav>
        <div className="flex items-center gap-2">
          {user ? <>
            <Link href="/dashboard?tab=notifications" className="relative hidden h-10 w-10 place-items-center rounded-full hover:bg-ink/5 sm:grid" aria-label="Notifications"><Bell size={19} />{unread > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-coral" aria-label={`${unread} unread notifications`} />}</Link>
            <Link href="/inbox" className="relative hidden h-10 w-10 place-items-center rounded-full hover:bg-ink/5 sm:grid" aria-label="Messages"><MessageCircle size={19} /></Link>
            <div className="relative hidden sm:block">
              <button onClick={() => setProfile(!profile)} className="flex items-center gap-2 rounded-full border border-ink/10 bg-white/70 py-1 pl-1 pr-3" aria-expanded={profile}>
                <Avatar firstName={user.firstName} lastName={user.lastName} color={user.avatarColor} size="sm" /><span className="text-xs font-bold">{user.firstName}</span><ChevronDown size={14} />
              </button>
              <AnimatePresence>{profile && <motion.div initial={{ opacity: 0, y: -8, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: .97 }} className="absolute right-0 top-12 w-52 rounded-2xl border border-ink/10 bg-white p-2 shadow-xl">
                {[ ["/dashboard", LayoutDashboard, "My dashboard"], ["/profile", CircleUserRound, "Profile settings"] ].map(([href, Icon, label]) => { const I = Icon as typeof LayoutDashboard; return <Link key={href as string} href={href as string} onClick={() => setProfile(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-paper"><I size={17} />{label as string}</Link>; })}
                <button onClick={logout} disabled={busy} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-red-700 hover:bg-red-50"><LogOut size={17} />Sign out</button>
              </motion.div>}</AnimatePresence>
            </div>
          </> : <><Link href="/login" className="hidden px-3 text-sm font-semibold sm:block">Log in</Link><Link href="/register" className="btn btn-primary !min-h-10 !px-4 !py-2 text-xs">Join free</Link></>}
          <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5 lg:hidden" onClick={() => setMenu(true)} aria-label="Open menu"><Menu size={21} /></button>
        </div>
      </div>
    </header>
    <AnimatePresence>{menu && <>
      <motion.button aria-label="Close menu" className="modal-backdrop fixed inset-0 z-50 lg:hidden" onClick={() => setMenu(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.aside className="fixed bottom-0 right-0 top-0 z-50 flex w-[min(88vw,380px)] flex-col bg-paper p-6 lg:hidden" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 28, stiffness: 260 }}>
        <div className="flex items-center justify-between"><Logo /><button onClick={() => setMenu(false)} className="grid h-10 w-10 place-items-center rounded-full bg-mist" aria-label="Close menu"><X size={20} /></button></div>
        <nav className="mt-10 flex flex-col gap-2">
          {links.map((link, index) => <motion.div key={link.href} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .06 * index }}><Link href={link.href} onClick={() => setMenu(false)} className="flex items-center justify-between border-b border-ink/10 py-4 text-2xl font-semibold tracking-tight">{link.label}<span>↗</span></Link></motion.div>)}
          {user && [["/dashboard", "Dashboard"], ["/inbox", "Messages"], ["/profile", "Profile"]].map(([href, label]) => <Link key={href} href={href} onClick={() => setMenu(false)} className="py-3 text-base font-semibold text-ink/65">{label}</Link>)}
        </nav>
        <div className="mt-auto">{user ? <button onClick={logout} className="btn btn-outline w-full"><LogOut size={17} />Sign out</button> : <Link href="/login" onClick={() => setMenu(false)} className="btn btn-primary w-full">Log in</Link>}<p className="muted mt-5 text-center text-xs">Vadodara only · Always free</p></div>
      </motion.aside>
    </>}</AnimatePresence>
    {user && <nav className="glass fixed bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full border border-ink/10 p-1.5 shadow-lg sm:hidden" aria-label="Quick navigation">
      <Link href="/rides" className={cn("grid h-11 w-12 place-items-center rounded-full", pathname === "/rides" ? "bg-ink text-lime" : "text-ink/60")} aria-label="Search"><Search size={19} /></Link>
      <Link href="/dashboard" className={cn("grid h-11 w-12 place-items-center rounded-full", pathname === "/dashboard" ? "bg-ink text-lime" : "text-ink/60")} aria-label="Dashboard"><LayoutDashboard size={19} /></Link>
      <Link href="/rides/new" className="grid h-12 w-12 place-items-center rounded-full bg-lime text-ink shadow" aria-label="Offer ride"><Plus size={22} /></Link>
      <Link href="/inbox" className={cn("grid h-11 w-12 place-items-center rounded-full", pathname === "/inbox" ? "bg-ink text-lime" : "text-ink/60")} aria-label="Inbox"><MessageCircle size={19} /></Link>
      <Link href="/profile" className={cn("grid h-11 w-12 place-items-center rounded-full", pathname === "/profile" ? "bg-ink text-lime" : "text-ink/60")} aria-label="Profile"><CircleUserRound size={19} /></Link>
    </nav>}
  </>;
}
