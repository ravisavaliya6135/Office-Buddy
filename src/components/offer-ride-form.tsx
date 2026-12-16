"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Bike, CalendarDays, CarFront, Check, Clock3, Info, MapPin, Repeat2, ShieldCheck, Users } from "lucide-react";
import { LandmarkSelect, LocalitySelect } from "@/components/locality-select";
import { Spinner } from "@/components/ui";
import { addDays, cn, formatDate, formatTime, toDateInput, WEEKDAYS } from "@/lib/utils";

export function OfferRideForm({ homeArea, workArea }: { homeArea: string; workArea: string }) {
  const router = useRouter();
  const [form, setForm] = useState({ vehicleType: "car", vehicleModel: "", vehicleNumber: "", origin: homeArea, destination: workArea, originLandmark: "", destinationLandmark: "", departureTime: "09:00", recurrence: "one_time", rideDate: toDateInput(addDays(new Date(), 1)), weekdays: [1,2,3,4,5] as number[], endsOn: "", seatsTotal: 2, notes: "" });
  const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((old) => ({ ...old, [key]: value }));
  function vehicle(type: string) { setForm((old) => ({ ...old, vehicleType: type, seatsTotal: type === "bike" ? 1 : Math.max(2, Number(old.seatsTotal)) })); }
  function weekday(day: number) { set("weekdays", form.weekdays.includes(day) ? form.weekdays.filter((item) => item !== day) : [...form.weekdays, day].sort()); }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (form.recurrence === "weekly" && !form.weekdays.length) {
      setError("Select at least one weekday for your weekly schedule.");
      return;
    }
    setBusy(true); setError("");
    const payload = { ...form, seatsTotal: Number(form.seatsTotal), rideDate: form.rideDate || null, endsOn: form.recurrence === "weekly" && form.endsOn ? form.endsOn : null, weekdays: form.recurrence === "weekly" ? form.weekdays : [] };
    const response = await fetch("/api/rides", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await response.json();
    if (!response.ok) { setError(data.error ?? "Please check the listing and try again."); setBusy(false); return; }
    router.push(form.recurrence === "weekly" ? `/rides/${data.ride.id}` : `/rides/${data.ride.id}?date=${form.rideDate}`);
    router.refresh();
  }
  return <form onSubmit={submit} className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
    <div className="space-y-6">
      <section className="card p-5 sm:p-7"><div className="mb-6"><span className="eyebrow text-forest">01 · Your vehicle</span><h2 className="mt-2 text-2xl font-bold tracking-tight">How are you travelling?</h2></div>
        <div className="grid grid-cols-2 gap-3">{[{ type: "car", label: "Car", body: "Up to 6 passenger seats", Icon: CarFront }, { type: "bike", label: "Bike / scooter", body: "One pillion seat", Icon: Bike }].map(({ type, label, body, Icon }) => <button type="button" key={type} onClick={() => vehicle(type)} className={cn("relative rounded-2xl border p-4 text-left transition-all", form.vehicleType === type ? "border-forest bg-[#eef6ea] shadow-sm" : "border-ink/10 bg-white hover:border-ink/30")}><Icon size={24} className="mb-3 text-forest" /><p className="font-bold">{label}</p><p className="muted mt-1 text-xs">{body}</p>{form.vehicleType === type && <span className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-forest text-white"><Check size={12} /></span>}</button>)}</div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2"><div><label className="label" htmlFor="vehicleModel">Make & model</label><input className="field" id="vehicleModel" value={form.vehicleModel} onChange={(e) => set("vehicleModel", e.target.value)} placeholder={form.vehicleType === "car" ? "e.g. Maruti Baleno" : "e.g. Honda Activa"} required minLength={2} /></div><div><label className="label" htmlFor="vehicleNumber">Registration number</label><input className="field uppercase" id="vehicleNumber" value={form.vehicleNumber} onChange={(e) => set("vehicleNumber", e.target.value.replace(/\s/g, ""))} placeholder="GJ06AB1234" required /><p className="muted mt-1.5 text-[11px]">Revealed only to confirmed riders.</p></div></div>
      </section>
      <section className="card p-5 sm:p-7"><div className="mb-6"><span className="eyebrow text-forest">02 · Your route</span><h2 className="mt-2 text-2xl font-bold tracking-tight">Where are the empty seats going?</h2></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="origin">1. Pickup area / locality</label><LocalitySelect id="origin" value={form.origin} onChange={(v) => setForm((old) => ({ ...old, origin: v, originLandmark: "" }))} /></div>
          <div><label className="label" htmlFor="destination">1. Destination area / office hub</label><LocalitySelect id="destination" value={form.destination} onChange={(v) => setForm((old) => ({ ...old, destination: v, destinationLandmark: "" }))} /></div>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="originLandmark">2. Pickup landmark in {form.origin || "area"} <span className="font-normal text-ink/40">(optional)</span></label><LandmarkSelect id="originLandmark" mode="offer" locality={form.origin} value={form.originLandmark} onChange={(v) => set("originLandmark", v)} placeholder="e.g. Gotri Circle or Gate 2" /></div>
          <div><label className="label" htmlFor="destinationLandmark">2. Drop landmark in {form.destination || "area"} <span className="font-normal text-ink/40">(optional)</span></label><LandmarkSelect id="destinationLandmark" mode="offer" locality={form.destination} value={form.destinationLandmark} onChange={(v) => set("destinationLandmark", v)} placeholder="e.g. Notus IT Park Block D" /></div>
        </div>
        <p className="mt-4 flex gap-2 rounded-xl bg-mist p-3 text-xs leading-5 text-ink/60"><Info size={15} className="mt-0.5 shrink-0" />Pick a public landmark inside the area so riders know the exact stretch without exposing your home address.</p>
      </section>
      <section className="card p-5 sm:p-7"><div className="mb-6"><span className="eyebrow text-forest">03 · Schedule & seats</span><h2 className="mt-2 text-2xl font-bold tracking-tight">Once, or part of your routine?</h2></div>
        <div className="grid grid-cols-2 gap-3">{[{ value: "one_time", label: "One-time ride", Icon: CalendarDays }, { value: "weekly", label: "Repeats weekly", Icon: Repeat2 }].map(({ value, label, Icon }) => <button type="button" key={value} onClick={() => set("recurrence", value)} className={cn("flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-bold", form.recurrence === value ? "border-forest bg-[#eef6ea]" : "border-ink/10 bg-white")}><Icon size={17} />{label}</button>)}</div>
        <div className="mt-5 grid gap-4 sm:grid-cols-3"><div><label className="label" htmlFor="rideDate">{form.recurrence === "weekly" ? "Starts on" : "Ride date"}</label><input className="field" id="rideDate" type="date" min={toDateInput(new Date())} value={form.rideDate} onChange={(e) => set("rideDate", e.target.value)} required /></div><div><label className="label" htmlFor="departureTime">Departure time</label><input className="field" id="departureTime" type="time" value={form.departureTime} onChange={(e) => set("departureTime", e.target.value)} required /></div><div><label className="label" htmlFor="seatsTotal">Seats offered</label><select className="field" id="seatsTotal" value={form.seatsTotal} onChange={(e) => set("seatsTotal", Number(e.target.value))}>{Array.from({ length: form.vehicleType === "bike" ? 1 : 6 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}</select></div></div>
        {form.recurrence === "weekly" && <div className="mt-5 rounded-2xl bg-paper p-4"><label className="label">Repeat on</label><div className="flex flex-wrap gap-2">{WEEKDAYS.map((day, index) => <button type="button" key={day} onClick={() => weekday(index)} className={cn("h-10 w-11 rounded-full text-xs font-bold transition-colors", form.weekdays.includes(index) ? "bg-forest text-white" : "bg-white text-ink/55 hover:bg-mist")} aria-pressed={form.weekdays.includes(index)}>{day}</button>)}</div><div className="mt-4 max-w-xs"><label className="label" htmlFor="endsOn">Ends on <span className="font-normal text-ink/40">(optional)</span></label><input className="field" id="endsOn" type="date" min={form.rideDate} value={form.endsOn} onChange={(e) => set("endsOn", e.target.value)} /></div><p className="muted mt-3 text-xs">Seat availability is tracked separately for every weekly departure.</p></div>}
        <div className="mt-5"><label className="label" htmlFor="notes">Helpful ride notes <span className="font-normal text-ink/40">(optional)</span></label><textarea className="field" id="notes" value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Luggage space, music, flexibility, helmet availability, accessibility needs…" maxLength={500} /><p className="muted mt-1 text-right text-[11px]">{form.notes.length}/500</p></div>
      </section>
      {error && <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}
      <button className="btn btn-primary w-full sm:w-auto" disabled={busy}>{busy ? <Spinner /> : <Check size={17} />}Publish free ride</button>
    </div>
    <aside className="lg:sticky lg:top-24"><div className="overflow-hidden rounded-[26px] bg-forest text-white shadow-xl"><div className="border-b border-white/10 p-5"><p className="eyebrow text-lime">Live listing preview</p><p className="mt-2 text-xs text-white/50">This is how neighbours will see your ride.</p></div><div className="p-6"><div className="flex items-center justify-between"><span className="badge bg-lime text-ink">{form.vehicleType === "car" ? <CarFront size={12} /> : <Bike size={12} />}{form.vehicleType}</span><span className="text-xs font-bold text-lime">₹0 · Free</span></div><div className="mt-7 space-y-5"><div className="flex gap-3"><MapPin size={18} className="mt-1 text-lime" /><div><p className="text-xs text-white/45">From</p><p className="mt-1 text-xl font-bold">{form.origin || "Pickup area"}</p><p className="mt-1 text-xs text-white/45">{form.originLandmark || "Public landmark"}</p></div></div><div className="ml-2 h-5 border-l border-dashed border-white/25" /><div className="flex gap-3"><MapPin size={18} className="mt-1 text-coral" /><div><p className="text-xs text-white/45">To</p><p className="mt-1 text-xl font-bold">{form.destination || "Destination"}</p></div></div></div><div className="mt-7 grid grid-cols-2 gap-3 border-t border-white/10 pt-5 text-xs"><span className="flex items-center gap-2 text-white/65"><Clock3 size={15} />{formatTime(form.departureTime)}</span><span className="flex items-center gap-2 text-white/65"><Users size={15} />{form.seatsTotal} seats</span><span className="col-span-2 flex items-center gap-2 text-white/65"><CalendarDays size={15} />{form.rideDate ? formatDate(form.rideDate) : "Choose a date"}</span>{form.recurrence === "weekly" && <span className="col-span-2 flex items-center gap-2 text-lime"><Repeat2 size={15} />{form.weekdays.length ? form.weekdays.map((d) => WEEKDAYS[d]).join(", ") : "Choose weekdays"}</span>}</div></div></div><div className="mt-4 flex gap-3 rounded-2xl border border-ink/10 p-4 text-xs leading-5 text-ink/55"><ShieldCheck size={19} className="shrink-0 text-forest" /><p>Accept only riders you feel comfortable with. Never ask for money, fuel contributions or a commission — Office Buddy rides are always free.</p></div></aside>
  </form>;
}
