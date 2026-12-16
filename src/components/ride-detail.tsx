"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Bike, CalendarDays, CarFront, CheckCircle2, Clock3, MessageCircle, Phone, Repeat2, ShieldCheck, Trash2, Users, XCircle } from "lucide-react";
import { Avatar, Rating, Spinner, StatusBadge } from "@/components/ui";
import { ReportDialog } from "@/components/report-dialog";
import { formatDate, formatTime, WEEKDAYS } from "@/lib/utils";
import { getLandmarksForLocality } from "@/lib/vadodara";

type Ride = {
  id: string; origin: string; destination: string; originLandmark: string; destinationLandmark: string; departureTime: string; rideDate: string | null; instanceDate: string;
  recurrence: string; weekdays: number[]; seatsTotal: number; seatsAvailable: number; vehicleType: string; vehicleModel: string; notes: string; status: string;
  driver: { id: string; name: string; firstName: string; lastNameInitial?: string; avatarColor: string; occupation: string }; rating: number; ratingCount: number;
};
type Booking = { id: string; status: string; seats: number; pickupNote: string; instanceDate: string; confirmedAt: string | null };
type Payload = { ride: Ride; isDriver: boolean; myRequest: Booking | null; contact: { phone: string; whatsappEnabled: boolean; vehicleNumber: string } | null };

export function RideDetail() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams(); const router = useRouter();
  const [data, setData] = useState<Payload | null>(null); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const [requesting, setRequesting] = useState(false); const [busy, setBusy] = useState(false); const [actionError, setActionError] = useState("");
  const [requestForm, setRequestForm] = useState({ seats: 1, pickupNote: "", message: "" });
  const load = useCallback(async () => {
    const response = await fetch(`/api/rides/${id}?date=${encodeURIComponent(params.get("date") ?? "")}`, { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) { setError(result.error ?? "Ride not found"); setLoading(false); return; }
    setData(result); setLoading(false);
  }, [id, params]);
  useEffect(() => {
    let active = true;
    fetch(`/api/rides/${id}?date=${encodeURIComponent(params.get("date") ?? "")}`, { cache: "no-store" })
      .then(async (response) => ({ ok: response.ok, result: await response.json() }))
      .then(({ ok, result }) => {
        if (!active) return;
        if (!ok) setError(result.error ?? "Ride not found");
        else setData(result);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError("Ride not found"); setLoading(false);
      });
    return () => { active = false; };
  }, [id, params]);
  async function submitRequest(event: FormEvent) {
    event.preventDefault(); if (!data) return; setBusy(true); setActionError("");
    const response = await fetch("/api/requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...requestForm, seats: Number(requestForm.seats), rideId: data.ride.id, instanceDate: data.ride.instanceDate }) });
    const result = await response.json(); setBusy(false);
    if (!response.ok) { setActionError(result.error ?? "Could not request this ride"); if (response.status === 401) setTimeout(() => router.push(`/login?next=/rides/${id}?date=${data.ride.instanceDate}`), 800); return; }
    setRequesting(false); await load();
  }
  async function requestAction(action: "cancel") {
    if (!data?.myRequest) return; setBusy(true); setActionError("");
    const response = await fetch(`/api/requests/${data.myRequest.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
    const result = await response.json(); setBusy(false); if (!response.ok) setActionError(result.error); else await load();
  }
  async function cancelRide() {
    if (!data || !window.confirm("Cancel this ride? All pending and confirmed passengers will be notified.")) return;
    setBusy(true); const response = await fetch(`/api/rides/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "cancel" }) });
    const result = await response.json(); setBusy(false); if (!response.ok) setActionError(result.error); else await load();
  }
  if (loading) return <main className="shell py-16"><div className="card skeleton h-[560px]" /></main>;
  if (error || !data) return <main className="shell py-20"><div className="card mx-auto max-w-xl p-10 text-center"><XCircle className="mx-auto text-coral" size={40} /><h1 className="mt-5 text-2xl font-bold">Ride unavailable</h1><p className="muted mt-3 text-sm">{error}</p><Link href="/rides" className="btn btn-primary mt-6">Search other rides</Link></div></main>;
  const { ride, myRequest, contact, isDriver } = data;
  const confirmed = myRequest?.status === "accepted";
  const pickupLandmarks = Array.from(new Set([ride.originLandmark, ...getLandmarksForLocality(ride.origin)].filter(Boolean)));
  const whatsapp = confirmed && contact?.whatsappEnabled ? `https://wa.me/91${contact.phone}?text=${encodeURIComponent(`Hi ${ride.driver.firstName}, this is about our confirmed Office Buddy ride from ${ride.origin} to ${ride.destination} on ${formatDate(ride.instanceDate)}.`)}` : null;
  return <main className="pb-8">
    <div className="bg-forest text-white"><div className="shell py-8 sm:py-12"><Link href="/rides" className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-white/55 hover:text-white"><ArrowLeft size={15} />Back to matches</Link><div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><div className="mb-4 flex flex-wrap gap-2"><span className="badge bg-lime text-ink">₹0 · Always free</span>{ride.recurrence === "weekly" && <span className="badge bg-white/10 text-white"><Repeat2 size={12} />Weekly ride</span>}<StatusBadge status={ride.status} /></div><h1 className="display text-4xl sm:text-6xl">{ride.origin} <span className="serif-accent font-normal text-lime">to</span><br />{ride.destination}</h1></div><div className="flex gap-6 text-sm"><div><p className="text-white/45">Departure</p><p className="mt-1 font-bold">{formatTime(ride.departureTime)}</p></div><div><p className="text-white/45">Date</p><p className="mt-1 font-bold">{ride.instanceDate ? formatDate(ride.instanceDate, { day: "numeric", month: "short" }) : "See schedule"}</p></div></div></div></div></div>
    <div className="shell grid items-start gap-8 py-8 lg:grid-cols-[1fr_380px] lg:py-12">
      <div className="space-y-6">
        <section className="card p-5 sm:p-7"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"><Link href={`/members/${ride.driver.id}`} className="flex items-center gap-4"><Avatar firstName={ride.driver.firstName} lastName={ride.driver.lastNameInitial ?? ride.driver.name.split(" ")[1] ?? ""} color={ride.driver.avatarColor} size="lg" /><div><p className="text-xs text-ink/45">Your ride provider</p><p className="mt-1 text-xl font-bold hover:underline">{ride.driver.name}</p><p className="muted mt-1 text-xs">{ride.driver.occupation || "Office Buddy member"}</p></div></Link><div className="flex items-center gap-4"><Rating value={ride.rating} count={ride.ratingCount} /><ReportDialog rideId={ride.id} reportedUserId={ride.driver.id} label="Report listing" /></div></div></section>
        <section className="card p-5 sm:p-7"><h2 className="text-xl font-bold">Ride plan</h2><div className="mt-6 grid grid-cols-[20px_1fr] gap-x-4"><div className="flex flex-col items-center"><span className="mt-1 h-3 w-3 rounded-full border-[3px] border-forest" /><span className="h-16 border-l border-dashed border-ink/25" /><span className="h-3 w-3 rounded-full bg-coral" /></div><div><p className="text-xs text-ink/45">Pickup area</p><p className="mt-1 font-bold">{ride.origin}</p><p className="muted mt-1 text-sm">{ride.originLandmark || "Exact meeting point shared privately after acceptance"}</p><p className="mt-7 text-xs text-ink/45">Destination area</p><p className="mt-1 font-bold">{ride.destination}</p><p className="muted mt-1 text-sm">{ride.destinationLandmark || "Ask the provider about a convenient drop"}</p></div></div>
          <div className="mt-7 grid grid-cols-2 gap-3 border-t border-ink/10 pt-6 sm:grid-cols-4">{[[ride.vehicleType === "car" ? CarFront : Bike, ride.vehicleModel, "Vehicle"],[Users,`${ride.seatsAvailable} of ${ride.seatsTotal} left`,"Available seats"],[Clock3,formatTime(ride.departureTime),"Leaves at"],[CalendarDays,ride.instanceDate ? formatDate(ride.instanceDate,{day:"numeric",month:"short"}) : "Weekly","This departure"]].map(([Icon,value,label])=>{const I=Icon as typeof CarFront;return <div key={label as string}><I size={18} className="mb-2 text-forest"/><p className="text-sm font-bold">{value as string}</p><p className="mt-1 text-[11px] text-ink/45">{label as string}</p></div>})}</div>
          {ride.recurrence === "weekly" && <div className="mt-5 flex flex-wrap items-center gap-2 rounded-xl bg-[#eee9ff] p-3 text-xs text-[#5d4c88]"><Repeat2 size={15} />Repeats every {ride.weekdays.map((day) => WEEKDAYS[day]).join(", ")}. This request is for {formatDate(ride.instanceDate)} only.</div>}
          {ride.notes && <div className="mt-6 rounded-2xl bg-paper p-4"><p className="label">Provider notes</p><p className="text-sm leading-6 text-ink/70">{ride.notes}</p></div>}
        </section>
        <section className="rounded-[24px] border border-ink/10 p-5 sm:p-7"><div className="flex gap-3"><ShieldCheck size={23} className="shrink-0 text-forest" /><div><h2 className="font-bold">A calmer first pickup</h2><ul className="muted mt-3 space-y-2 text-sm leading-6"><li>Meet at the public landmark and check the vehicle number after confirmation.</li><li>Tell someone you trust about the ride. Never pay a fare or fuel contribution.</li><li>Trust your instincts — you can cancel or report without sharing a reason with the other member.</li></ul></div></div></section>
      </div>
      <aside className="lg:sticky lg:top-24">
        <div className="card overflow-hidden"><div className="border-b border-ink/10 p-5"><div className="flex items-center justify-between"><div><p className="text-xs text-ink/45">Your cost</p><p className="mt-1 text-3xl font-bold tracking-tight">₹0 <span className="text-sm font-normal text-ink/45">forever</span></p></div><span className="badge bg-mist text-ink"><Users size={13} />{ride.seatsAvailable} left</span></div></div>
          <div className="p-5">
            {actionError && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-800">{actionError}</p>}
            {isDriver ? <div><div className="rounded-2xl bg-[#eef6ea] p-4 text-sm leading-6 text-forest"><CheckCircle2 size={20} className="mb-2" />This is your listing. Review passenger requests from your dashboard.</div><Link href="/dashboard?tab=requests" className="btn btn-primary mt-4 w-full">Manage requests</Link>{ride.status === "active" && <button onClick={cancelRide} disabled={busy} className="btn btn-danger mt-3 w-full"><Trash2 size={15} />Cancel ride</button>}</div> : confirmed ? <div><div className="rounded-2xl bg-[#e7f6e3] p-4"><CheckCircle2 size={25} className="text-green-700" /><h2 className="mt-3 text-lg font-bold text-green-950">Your seat is confirmed</h2><p className="mt-2 text-xs leading-5 text-green-900/65">Booking confirmed automatically when {ride.driver.firstName} accepted. Coordinate your public pickup below.</p></div><Link href={`/inbox?request=${myRequest.id}`} className="btn btn-primary mt-4 w-full"><MessageCircle size={17} />Open in-app chat</Link>{whatsapp && <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-lime mt-3 w-full"><MessageCircle size={17} />Continue on WhatsApp</a>}{contact && <a href={`tel:+91${contact.phone}`} className="btn btn-outline mt-3 w-full"><Phone size={16} />Call {ride.driver.firstName}</a>}{contact && <div className="mt-4 rounded-xl bg-paper p-3 text-xs text-ink/60"><span className="font-bold text-ink">Vehicle:</span> {contact.vehicleNumber}<br /><span className="mt-1 inline-block font-bold text-ink">Pickup:</span> {myRequest.pickupNote || ride.originLandmark || "Coordinate in chat"}</div>}<button onClick={() => requestAction("cancel")} disabled={busy} className="mt-4 w-full text-xs font-semibold text-red-700">Cancel confirmed seat</button></div> : myRequest?.status === "pending" ? <div><div className="rounded-2xl bg-[#fff5d9] p-4"><Clock3 size={24} className="text-[#8a6811]" /><h2 className="mt-3 text-lg font-bold">Request sent</h2><p className="mt-2 text-xs leading-5 text-ink/55">{ride.driver.firstName} can now accept or reject. Your seat and chat activate automatically on acceptance.</p></div><button onClick={() => requestAction("cancel")} disabled={busy} className="btn btn-outline mt-4 w-full">Withdraw request</button></div> : requesting ? <form onSubmit={submitRequest} className="space-y-4"><h2 className="text-lg font-bold">Request {ride.seatsAvailable > 1 ? "your seats" : "your seat"}</h2><div><label className="label" htmlFor="seats">Seats needed</label><select id="seats" className="field" value={requestForm.seats} onChange={(e) => setRequestForm({ ...requestForm, seats: Number(e.target.value) })}>{Array.from({ length: Math.min(4, ride.seatsAvailable) }, (_, i) => i + 1).map((n) => <option key={n}>{n}</option>)}</select></div><div><label className="label" htmlFor="pickupNote">Preferred public pickup in {ride.origin}</label>{pickupLandmarks.length > 0 && <div className="mb-2 flex flex-wrap gap-1.5">{pickupLandmarks.map((spot) => <button type="button" key={spot} onClick={() => setRequestForm({ ...requestForm, pickupNote: spot })} className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${requestForm.pickupNote === spot ? "border-forest bg-[#eef6ea] text-forest" : "border-ink/15 bg-white text-ink/65 hover:border-ink/35"}`}>{spot}</button>)}</div>}<input id="pickupNote" className="field" value={requestForm.pickupNote} onChange={(e) => setRequestForm({ ...requestForm, pickupNote: e.target.value })} placeholder={ride.originLandmark || `A landmark in ${ride.origin}`} maxLength={180} /></div><div><label className="label" htmlFor="message">A short introduction</label><textarea id="message" className="field" value={requestForm.message} onChange={(e) => setRequestForm({ ...requestForm, message: e.target.value })} placeholder={`Hi ${ride.driver.firstName}, this ride fits my commute because…`} maxLength={400} /></div><p className="text-[11px] leading-5 text-ink/45">This is a request, not an instant booking. Your contact details stay hidden until accepted.</p><button className="btn btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : <Users size={16} />}Send seat request</button><button type="button" onClick={() => setRequesting(false)} className="w-full text-xs text-ink/50">Not now</button></form> : <div>{myRequest?.status === "rejected" && <div className="mb-4 rounded-xl bg-red-50 p-3 text-xs leading-5 text-red-800">This request was not accepted. You may send a new request if plans have changed.</div>}{ride.status !== "active" ? <p className="text-sm text-ink/55">This ride is no longer accepting requests.</p> : ride.seatsAvailable < 1 ? <p className="text-sm text-ink/55">All seats are currently booked for this departure.</p> : <button onClick={() => setRequesting(true)} className="btn btn-primary w-full"><Users size={17} />Request a seat</button>}<p className="mt-4 text-center text-[11px] leading-5 text-ink/45">No payment. No card. No booking fee.<br />The provider reviews every request.</p></div>}
          </div>
        </div>
        <p className="muted mt-4 px-3 text-center text-[11px] leading-5">Only confirmed participants can see phone numbers, vehicle registration and private chat.</p>
      </aside>
    </div>
  </main>;
}
