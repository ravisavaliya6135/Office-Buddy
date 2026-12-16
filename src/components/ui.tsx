import Link from "next/link";
import { ArrowRight, CarFront, Star } from "lucide-react";
import { cn, initials } from "@/lib/utils";

export function Logo({ light = false }: { light?: boolean }) {
  return <Link href="/" className={cn("group inline-flex items-center gap-2.5 font-bold tracking-[-.04em]", light ? "text-white" : "text-ink")} aria-label="Office Buddy home">
    <span className={cn("relative grid h-9 w-9 place-items-center rounded-xl transition-transform group-hover:-rotate-6", light ? "bg-lime text-ink" : "bg-ink text-lime")}>
      <CarFront size={19} strokeWidth={2.2} />
      <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-paper bg-coral" />
    </span>
    <span className="text-[19px]">office<span className="font-normal">buddy</span></span>
  </Link>;
}

export function Avatar({ firstName, lastName = "", color = "#dfff73", size = "md" }: { firstName: string; lastName?: string; color?: string; size?: "sm" | "md" | "lg" | "xl" }) {
  const sizes = { sm: "h-8 w-8 text-[10px]", md: "h-11 w-11 text-xs", lg: "h-14 w-14 text-sm", xl: "h-24 w-24 text-2xl" };
  return <span className={cn("inline-grid shrink-0 place-items-center rounded-full border border-ink/10 font-bold text-ink", sizes[size])} style={{ backgroundColor: color }} aria-hidden="true">{initials(firstName, lastName)}</span>;
}

export function Rating({ value, count, light = false }: { value: number; count?: number; light?: boolean }) {
  return <span className={cn("inline-flex items-center gap-1 text-xs font-semibold", light ? "text-white/80" : "text-ink/70")}>
    <Star size={13} className="fill-[#e8a629] text-[#e8a629]" /> {value ? value.toFixed(1) : "New"}{typeof count === "number" && count > 0 ? <span className="font-normal opacity-60">({count})</span> : null}
  </span>;
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    accepted: "bg-[#e2f6df] text-[#256332]", confirmed: "bg-[#e2f6df] text-[#256332]",
    pending: "bg-[#fff3cd] text-[#795d09]", rejected: "bg-[#fee9e5] text-[#a13a2b]",
    cancelled: "bg-[#eceeeb] text-[#667068]", active: "bg-[#e5f2ff] text-[#275b85]", completed: "bg-[#ece8fa] text-[#5e4b8a]",
  };
  return <span className={cn("badge", styles[status] ?? "bg-mist text-ink")}><span className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />{status === "accepted" ? "Confirmed" : status.charAt(0).toUpperCase() + status.slice(1)}</span>;
}

export function EmptyState({ icon, title, body, href, action }: { icon?: React.ReactNode; title: string; body: string; href?: string; action?: string }) {
  return <div className="card flex flex-col items-center px-6 py-14 text-center">
    {icon ? <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-mist text-forest">{icon}</div> : null}
    <h3 className="text-xl font-bold tracking-tight">{title}</h3><p className="muted mt-2 max-w-md text-sm leading-6">{body}</p>
    {href && action ? <Link href={href} className="btn btn-primary mt-6">{action}<ArrowRight size={16} /></Link> : null}
  </div>;
}

export function PageIntro({ eyebrow, title, body, action }: { eyebrow: string; title: string; body: string; action?: React.ReactNode }) {
  return <div className="flex flex-col gap-5 pb-8 pt-10 sm:flex-row sm:items-end sm:justify-between sm:pb-10 sm:pt-14">
    <div><p className="eyebrow mb-3 text-forest">{eyebrow}</p><h1 className="display text-4xl sm:text-5xl">{title}</h1><p className="muted mt-4 max-w-2xl text-sm leading-6 sm:text-base">{body}</p></div>{action}
  </div>;
}

export function Spinner() {
  return <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-label="Loading" />;
}
