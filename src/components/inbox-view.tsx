"use client";

import { FormEvent, KeyboardEvent, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, CalendarDays, CarFront, CheckCheck, MessageCircle, Phone, Search, Send, ShieldCheck } from "lucide-react";
import { Avatar, EmptyState, Spinner } from "@/components/ui";
import { cn, formatDate, formatTime, relativeTime } from "@/lib/utils";

type Conversation = { id: string; instanceDate: string; ride: { id: string; origin: string; destination: string; departureTime: string; vehicleModel: string; driver: { id: string; name: string; firstName: string; lastNameInitial?: string; avatarColor: string } }; other: { id: string; firstName: string; lastName: string; avatarColor: string } };
type Message = { id: string; senderId: string; body: string; createdAt: string; readAt: string | null; firstName: string };
type Thread = { messages: Message[]; other: { id: string; firstName: string; lastName: string; avatarColor: string; phone: string; whatsappEnabled: boolean }; ride: { id: string; origin: string; destination: string; departureTime: string; vehicleNumber: string } };

export function InboxView({ userId }: { userId: string }) {
  const params = useSearchParams(); const router = useRouter();
  const [conversations, setConversations] = useState<Conversation[]>([]); const [selected, setSelected] = useState(params.get("request") ?? "");
  const [thread, setThread] = useState<Thread | null>(null); const [loading, setLoading] = useState(true); const [threadLoading, setThreadLoading] = useState(false);
  const [body, setBody] = useState(""); const [sending, setSending] = useState(false); const [error, setError] = useState(""); const [query, setQuery] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    fetch("/api/dashboard").then((r) => r.json()).then((data) => {
      const bookings = (data.bookings ?? []).filter((item: { status: string }) => item.status === "accepted").map((item: { id: string; instanceDate: string; ride: Conversation["ride"] }) => ({ id: item.id, instanceDate: item.instanceDate, ride: item.ride, other: { id: item.ride.driver.id, firstName: item.ride.driver.firstName, lastName: item.ride.driver.lastNameInitial ?? "", avatarColor: item.ride.driver.avatarColor } }));
      const incoming = (data.incoming ?? []).filter((item: { status: string }) => item.status === "accepted").map((item: { id: string; instanceDate: string; ride: Conversation["ride"]; passenger: Conversation["other"] }) => ({ id: item.id, instanceDate: item.instanceDate, ride: item.ride, other: item.passenger }));
      const all = [...bookings, ...incoming]; setConversations(all);
      const initial = params.get("request"); if (!selected && all[0]) { setSelected(all[0].id); router.replace(`/inbox?request=${all[0].id}`, { scroll: false }); } else if (initial) setSelected(initial);
      setLoading(false);
    }).catch(() => { setError("Could not load conversations"); setLoading(false); });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const loadThread = useCallback(async (quiet = false) => {
    if (!selected) return;
    if (!quiet) setThreadLoading(true);
    const response = await fetch(`/api/messages?requestId=${selected}`, { cache: "no-store" }); const data = await response.json();
    if (response.ok) { setThread(data); setError(""); setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: quiet ? "auto" : "smooth" }), 30); } else setError(data.error ?? "Could not load messages.");
    setThreadLoading(false);
  }, [selected]);
  useEffect(() => {
    if (!selected) return;
    let active = true;
    fetch(`/api/messages?requestId=${selected}`, { cache: "no-store" })
      .then(async (response) => ({ ok: response.ok, data: await response.json() }))
      .then(({ ok, data }) => {
        if (!active) return;
        if (ok) {
          setThread(data); setError("");
          setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 30);
        } else {
          setError(data.error ?? "Could not load messages.");
        }
        setThreadLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError("Could not load messages."); setThreadLoading(false);
      });
    const timer = setInterval(() => { if (document.visibilityState === "visible") void loadThread(true); }, 8000);
    return () => { active = false; clearInterval(timer); };
  }, [loadThread, selected]);
  function choose(id: string) {
    if (id === selected) return;
    setThread(null); setThreadLoading(true); setError(""); setSelected(id);
    router.replace(`/inbox?request=${id}`, { scroll: false });
  }
  async function send(event?: FormEvent) {
    event?.preventDefault(); if (!body.trim() || sending) return; setSending(true); setError("");
    const response = await fetch("/api/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ requestId: selected, body: body.trim() }) }); const data = await response.json(); setSending(false);
    if (!response.ok) { setError(data.error); return; }
    setThread((old) => old ? { ...old, messages: [...old.messages, data.message] } : old); setBody(""); setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 30);
  }
  function keyDown(event: KeyboardEvent<HTMLTextAreaElement>) { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void send(); } }
  const filtered = conversations.filter((item) => `${item.other.firstName} ${item.other.lastName} ${item.ride.origin} ${item.ride.destination}`.toLowerCase().includes(query.toLowerCase()));
  if (loading) return <main className="shell py-12"><div className="card skeleton h-[650px]" /></main>;
  if (!conversations.length) return <main className="shell py-14"><div className="mb-8"><p className="eyebrow text-forest">Private ride coordination</p><h1 className="display mt-3 text-5xl">Messages.</h1></div><EmptyState icon={<MessageCircle size={24} />} title="Chat unlocks with a confirmed seat" body="Once a provider accepts your request — or you accept a passenger — your private conversation will appear here. Phone numbers remain optional through WhatsApp settings." href="/rides" action="Find a ride" /></main>;
  return <main className="shell py-6 sm:py-10"><div className="mb-6 hidden sm:block"><p className="eyebrow text-forest">Confirmed-ride conversations</p><h1 className="display mt-2 text-4xl">Messages.</h1></div>
    <div className="card grid h-[calc(100svh-150px)] min-h-[590px] overflow-hidden sm:h-[720px] md:grid-cols-[330px_1fr]">
      <aside className={cn("flex min-h-0 flex-col border-r border-ink/10", selected && "hidden md:flex")}><div className="border-b border-ink/10 p-4"><div className="flex items-center justify-between"><h2 className="font-bold">Ride chats</h2><span className="badge bg-mist text-ink/50">{conversations.length}</span></div><div className="relative mt-3"><Search size={15} className="absolute left-3 top-3.5 text-ink/35" /><input value={query} onChange={(e) => setQuery(e.target.value)} className="field !min-h-10 !py-2 !pl-9 text-xs" placeholder="Search people or routes" aria-label="Search conversations" /></div></div><div className="no-scrollbar flex-1 overflow-y-auto">{filtered.map((item) => <button key={item.id} onClick={() => choose(item.id)} className={cn("flex w-full gap-3 border-b border-ink/5 p-4 text-left transition-colors", selected === item.id ? "bg-[#edf4e6]" : "hover:bg-paper")}><Avatar firstName={item.other.firstName} lastName={item.other.lastName} color={item.other.avatarColor} /><div className="min-w-0 flex-1"><div className="flex justify-between gap-2"><p className="truncate text-sm font-bold">{item.other.firstName} {item.other.lastName.charAt(0)}</p><span className="shrink-0 text-[10px] text-ink/35">{formatDate(item.instanceDate,{day:"numeric",month:"short"})}</span></div><p className="mt-1 truncate text-xs text-ink/55">{item.ride.origin} → {item.ride.destination}</p><p className="mt-1 text-[10px] text-ink/35">{formatTime(item.ride.departureTime)} · {item.ride.vehicleModel}</p></div></button>)}{!filtered.length && <p className="muted p-6 text-center text-xs">No conversations match.</p>}</div><p className="border-t border-ink/10 p-3 text-center text-[10px] leading-4 text-ink/40">Only you and your confirmed ride buddy can read these messages.</p></aside>
      <section className={cn("relative min-h-0 flex-col", selected ? "flex" : "hidden md:flex")}>
        {threadLoading || !thread ? <div className="grid flex-1 place-items-center"><Spinner /></div> : <><header className="flex items-center gap-3 border-b border-ink/10 bg-white/70 p-3 sm:p-4"><button className="p-2 md:hidden" onClick={() => { setSelected(""); setThread(null); router.replace("/inbox"); }} aria-label="Back to conversations"><ArrowLeft size={19} /></button><Avatar firstName={thread.other.firstName} lastName={thread.other.lastName} color={thread.other.avatarColor} /><div className="min-w-0 flex-1"><p className="text-sm font-bold">{thread.other.firstName}{thread.other.lastName ? ` ${thread.other.lastName.charAt(0)}.` : ""}</p><p className="truncate text-[11px] text-ink/50">{thread.ride.origin} → {thread.ride.destination} · {thread.ride.vehicleNumber}</p></div><a href={`tel:+91${thread.other.phone}`} className="grid h-9 w-9 place-items-center rounded-full border border-ink/10" aria-label="Call ride buddy"><Phone size={16} /></a>{thread.other.whatsappEnabled && <a href={`https://wa.me/91${thread.other.phone}`} target="_blank" rel="noopener noreferrer" className="btn btn-lime hidden !min-h-9 !px-3 !py-1 text-xs sm:flex">WhatsApp</a>}</header>
          <div className="grid-paper flex-1 overflow-y-auto bg-paper/50 p-4 sm:p-6"><div className="mx-auto mb-6 flex max-w-sm items-center gap-2 rounded-full bg-mist px-3 py-2 text-center text-[10px] leading-4 text-ink/50"><ShieldCheck size={14} className="shrink-0 text-forest" />Keep ride details here. Never send passwords, OTPs or payments.</div><div className="space-y-3"><AnimatePresence initial={false}>{thread.messages.map((message) => { const mine=message.senderId===userId; return <motion.div key={message.id} initial={{ opacity: 0, y: 8, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={cn("flex",mine?"justify-end":"justify-start")}><div className={cn("max-w-[82%] rounded-2xl px-4 py-3 sm:max-w-[65%]",mine?"rounded-br-md bg-forest text-white":"rounded-bl-md border border-ink/10 bg-white")}><p className="whitespace-pre-wrap break-words text-sm leading-5">{message.body}</p><p className={cn("mt-1 flex items-center justify-end gap-1 text-[9px]",mine?"text-white/45":"text-ink/35")}>{relativeTime(message.createdAt)}{mine&&<CheckCheck size={11} className={message.readAt?"text-lime":""} />}</p></div></motion.div>})}</AnimatePresence>{!thread.messages.length && <p className="muted py-16 text-center text-sm">Say hello and agree on a public pickup point.</p>}</div><div ref={bottomRef} /></div>
          {error && <p className="bg-red-50 px-4 py-2 text-xs text-red-700">{error}</p>}<form onSubmit={send} className="flex items-end gap-2 border-t border-ink/10 bg-white p-3 sm:p-4"><textarea value={body} onChange={(e)=>setBody(e.target.value)} onKeyDown={keyDown} rows={1} maxLength={1000} className="field max-h-28 !min-h-11 flex-1 !py-3 text-sm" placeholder={`Message ${thread.other.firstName}…`} aria-label="Message" /><button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-lime disabled:opacity-40" disabled={!body.trim()||sending} aria-label="Send message">{sending?<Spinner/>:<Send size={17}/>}</button></form></>}
      </section>
    </div>
  </main>;
}
