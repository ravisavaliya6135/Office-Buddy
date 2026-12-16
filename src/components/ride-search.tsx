"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDownUp, CalendarDays, ChevronDown, Clock3, Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { LandmarkSelect, LocalitySelect } from "@/components/locality-select";
import { RideCard } from "@/components/ride-card";
import { EmptyState } from "@/components/ui";
import type { MatchedRide } from "@/lib/rides";
import { addDays, toDateInput } from "@/lib/utils";
import { POPULAR_ROUTES } from "@/lib/vadodara";

export function RideSearch() {
  const params = useSearchParams();
  const router = useRouter();
  const tomorrow = toDateInput(addDays(new Date(), 1));
  const [form, setForm] = useState({
    origin: params.get("origin") ?? "Gotri",
    destination: params.get("destination") ?? "Alkapuri",
    originLandmark: params.get("originLandmark") ?? "",
    destinationLandmark: params.get("destinationLandmark") ?? "",
    date: params.get("date") ?? tomorrow,
    time: params.get("time") ?? "09:00",
    vehicle: params.get("vehicle") ?? "all",
    flexibility: params.get("flexibility") ?? "90",
  });
  const [rides, setRides] = useState<MatchedRide[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState(false);
  const [searched, setSearched] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const set = (key: keyof typeof form, value: string) => setForm((old) => ({ ...old, [key]: value }));
  const runSearch = useCallback(async (values = form) => {
    abortRef.current?.abort(); const controller = new AbortController(); abortRef.current = controller;
    setLoading(true); setError(""); setSearched(true);
    const query = new URLSearchParams(values);
    try {
      const response = await fetch(`/api/rides?${query}`, { signal: controller.signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Search failed");
      setRides(data.rides); router.replace(`/rides?${query}`, { scroll: false });
    } catch (cause) { if (cause instanceof Error && cause.name !== "AbortError") setError(cause.message); }
    finally { if (!controller.signal.aborted) setLoading(false); }
  }, [form, router]);
  useEffect(() => {
    const controller = new AbortController();
    abortRef.current = controller;
    const query = new URLSearchParams(form);
    fetch(`/api/rides?${query}`, { signal: controller.signal })
      .then(async (response) => ({ ok: response.ok, data: await response.json() }))
      .then(({ ok, data }) => {
        if (controller.signal.aborted) return;
        if (!ok) throw new Error(data.error ?? "Search failed");
        setRides(data.rides);
        setSearched(true);
        setLoading(false);
      })
      .catch((cause) => {
        if (cause instanceof Error && cause.name !== "AbortError") {
          setError(cause.message);
          setSearched(true);
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  function submit(event: FormEvent) { event.preventDefault(); void runSearch(); }
  function swap() { const next = { ...form, origin: form.destination, destination: form.origin, originLandmark: form.destinationLandmark, destinationLandmark: form.originLandmark }; setForm(next); void runSearch(next); }
  function popular(from: string, to: string) { const next = { ...form, origin: from, destination: to, originLandmark: "", destinationLandmark: "" }; setForm(next); void runSearch(next); window.scrollTo({ top: 0, behavior: "smooth" }); }
  return <>
    <section className="relative overflow-hidden bg-forest pb-9 pt-10 text-white sm:pb-12 sm:pt-14">
      <div className="grid-paper absolute inset-0 opacity-10" /><div className="shell relative">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="eyebrow mb-3 text-lime">Vadodara ride finder</p><h1 className="display text-4xl sm:text-6xl">Going my <span className="serif-accent text-lime">way?</span></h1></div><p className="max-w-sm text-sm leading-6 text-white/55">We match routes, direction and departure time — not just two pins on a map. Every result is within Vadodara and completely free.</p></div>
        <form onSubmit={submit} className="rounded-[24px] bg-paper p-3 text-ink shadow-2xl sm:p-4">
          <div className="grid items-end gap-3 md:grid-cols-[1fr_42px_1fr_170px_150px_auto]">
            <div><label className="label" htmlFor="origin">1. Pickup area</label><LocalitySelect id="origin" value={form.origin} onChange={(v) => setForm((old) => ({ ...old, origin: v, originLandmark: "" }))} /></div>
            <button type="button" onClick={swap} className="mx-auto mb-1 grid h-10 w-10 place-items-center rounded-full border border-ink/15 bg-white transition-transform hover:rotate-180" aria-label="Swap pickup and destination"><ArrowDownUp size={16} /></button>
            <div><label className="label" htmlFor="destination">1. Destination / office hub</label><LocalitySelect id="destination" value={form.destination} onChange={(v) => setForm((old) => ({ ...old, destination: v, destinationLandmark: "" }))} /></div>
            <div><label className="label" htmlFor="date">Travel date</label><div className="relative"><input id="date" type="date" min={toDateInput(new Date())} className="field" value={form.date} onChange={(e) => set("date", e.target.value)} required /><CalendarDays className="pointer-events-none absolute right-3 top-4 hidden" size={16} /></div></div>
            <div><label className="label" htmlFor="time">Around</label><input id="time" type="time" className="field" value={form.time} onChange={(e) => set("time", e.target.value)} required /></div>
            <button className="btn btn-primary w-full md:w-auto" disabled={loading}><Search size={17} />Search</button>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div><label className="label !text-[11px]" htmlFor="originLandmark">2. Pickup landmark in {form.origin || "area"} <span className="font-normal text-ink/40">(optional)</span></label><LandmarkSelect id="originLandmark" mode="search" locality={form.origin} value={form.originLandmark} onChange={(v) => set("originLandmark", v)} className="!min-h-11 !py-2 text-xs" /></div>
            <div><label className="label !text-[11px]" htmlFor="destinationLandmark">2. Drop landmark in {form.destination || "area"} <span className="font-normal text-ink/40">(optional)</span></label><LandmarkSelect id="destinationLandmark" mode="search" locality={form.destination} value={form.destinationLandmark} onChange={(v) => set("destinationLandmark", v)} className="!min-h-11 !py-2 text-xs" /></div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-ink/10 px-1 pt-3">
            <button type="button" onClick={() => setFilters(!filters)} className="flex items-center gap-2 text-xs font-bold"><SlidersHorizontal size={14} />More filters<ChevronDown size={14} className={filters ? "rotate-180 transition-transform" : "transition-transform"} /></button><span className="text-[11px] text-ink/45">Currently matching within ±{form.flexibility} minutes</span>
            <AnimatePresence>{filters && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex w-full flex-wrap items-end gap-4 overflow-hidden pt-2">
              <div><label className="label" htmlFor="vehicle">Vehicle</label><select id="vehicle" className="field !min-h-10 !py-2 text-xs" value={form.vehicle} onChange={(e) => set("vehicle", e.target.value)}><option value="all">Car or bike</option><option value="car">Car only</option><option value="bike">Bike only</option></select></div>
              <div className="min-w-[220px] flex-1"><label className="label" htmlFor="flexibility">Departure flexibility: ±{form.flexibility} min</label><input id="flexibility" type="range" min="15" max="180" step="15" value={form.flexibility} onChange={(e) => set("flexibility", e.target.value)} className="w-full accent-[#1d4b36]" /></div>
              <button type="submit" className="btn btn-outline !min-h-10 !py-2 text-xs">Apply filters</button>
            </motion.div>}</AnimatePresence>
          </div>
        </form>
      </div>
    </section>
    <main className="shell py-10 sm:py-14">
      <div className="mb-7 flex items-end justify-between gap-4"><div><p className="eyebrow text-forest">Matched for you</p><h2 className="mt-2 text-2xl font-bold tracking-tight">{loading ? "Finding your best matches…" : searched ? `${rides.length} ${rides.length === 1 ? "ride" : "rides"} heading your way` : "Available rides"}</h2></div>{!loading && rides.length > 0 && <span className="hidden items-center gap-1.5 text-xs text-ink/45 sm:flex"><Sparkles size={14} />Best match first</span>}</div>
      {error && <div role="alert" className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}
      {loading ? <div className="grid gap-5 lg:grid-cols-2">{[1,2,3,4].map((item) => <div key={item} className="card skeleton h-[400px]" />)}</div> : rides.length ? <motion.div layout className="grid items-start gap-5 lg:grid-cols-2">{rides.map((ride, index) => <RideCard key={`${ride.id}-${ride.instanceDate}`} ride={ride} index={index} />)}</motion.div> : <EmptyState icon={<Search size={24} />} title="No exact matches on this departure" body="Try widening your time flexibility, searching a nearby locality, or choosing another date. New rides appear as neighbours publish their normal commutes." action="Offer this ride instead" href="/rides/new" />}
      <section className="mt-16"><div className="mb-5 flex items-end justify-between"><div><p className="eyebrow text-forest">Commute shortcuts</p><h2 className="mt-2 text-2xl font-bold tracking-tight">Popular Vadodara routes</h2></div></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{POPULAR_ROUTES.map((route) => <button key={`${route.from}-${route.to}`} onClick={() => popular(route.from, route.to)} className="card group p-5 text-left transition-colors hover:bg-white"><div className="flex items-center justify-between"><p className="font-bold">{route.from} <span className="mx-1 font-normal text-ink/35">→</span> {route.to}</p><Clock3 size={16} className="text-ink/35" /></div><p className="mt-2 text-xs text-ink/50">{route.note}</p><p className="mt-4 text-[11px] font-semibold text-forest">Usually {route.minutes} min · Search this route</p></button>)}</div></section>
    </main>
  </>;
}
