"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Check, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import { LocalitySelect } from "@/components/locality-select";
import { Spinner } from "@/components/ui";
import { safeNextPath } from "@/lib/utils";

export function AuthForm({ mode, showDemo = false }: { mode: "login" | "register"; showDemo?: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", password: "", homeArea: "", workArea: "" });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (key: keyof typeof form, value: string) => setForm((old) => ({ ...old, [key]: value }));
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    const response = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await response.json();
    if (!response.ok) { setError(data.error ?? "Please try again."); setBusy(false); return; }
    router.push(safeNextPath(params.get("next"))); router.refresh();
  }
  function useDemo() { setForm((old) => ({ ...old, email: "demo@officebuddy.in", password: "OfficeBuddy1" })); setError(""); }
  const input = (key: keyof typeof form, label: string, type = "text", placeholder = "") => <div><label className="label" htmlFor={key}>{label}</label><input className="field" id={key} type={type} value={form[key]} onChange={(e) => set(key, key === "phone" ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value)} placeholder={placeholder} required pattern={key === "phone" ? "[6-9][0-9]{9}" : undefined} title={key === "phone" ? "Enter a valid 10-digit Indian mobile number" : undefined} autoComplete={key === "email" ? "email" : key === "password" ? (mode === "login" ? "current-password" : "new-password") : undefined} /></div>;
  return <div className="w-full max-w-[540px]">
    <div className="mb-8"><p className="eyebrow mb-4 text-forest">{mode === "login" ? "Welcome back" : "Your commute community"}</p><h1 className="display text-5xl sm:text-6xl">{mode === "login" ? <>Good to see<br /><span className="serif-accent text-forest">you again.</span></> : <>Let’s share<br /><span className="serif-accent text-forest">the way.</span></>}</h1><p className="muted mt-5 max-w-md text-sm leading-6">{mode === "login" ? "Your rides, requests and conversations are waiting." : "A few details help us find relevant rides. Your phone and email always stay private until you confirm a ride."}</p></div>
    <form onSubmit={submit} className="card space-y-5 p-5 sm:p-7">
      {mode === "register" && <div className="grid grid-cols-2 gap-3">{input("firstName", "First name", "text", "Ananya")}{input("lastName", "Last name", "text", "Shah")}</div>}
      {input("email", "Email address", "email", "you@example.com")}
      {mode === "register" && input("phone", "Mobile number", "tel", "98765 43210")}
      <div><label className="label" htmlFor="password">Password</label><div className="relative"><input className="field pr-12" id="password" type={show ? "text" : "password"} value={form.password} onChange={(e) => set("password", e.target.value)} required minLength={mode === "register" ? 8 : 1} placeholder={mode === "register" ? "8+ characters, letter & number" : "Your password"} /><button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-ink/50" aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></div>
      {mode === "register" && <div className="grid gap-4 sm:grid-cols-2"><div><label className="label" htmlFor="homeArea">Home locality</label><LocalitySelect id="homeArea" value={form.homeArea} onChange={(value) => set("homeArea", value)} showHint /></div><div><label className="label" htmlFor="workArea">Work / office hub</label><LocalitySelect id="workArea" value={form.workArea} onChange={(value) => set("workArea", value)} showHint /></div></div>}
      {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>}
      <button className="btn btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : <LockKeyhole size={17} />}{mode === "login" ? "Log in securely" : "Create my free account"}{!busy && <ArrowRight size={17} />}</button>
      {mode === "login" && showDemo && <button type="button" onClick={useDemo} className="w-full text-center text-xs font-semibold text-forest underline decoration-forest/30 underline-offset-4">Fill preview account details</button>}
      <p className="text-center text-xs leading-5 text-ink/55">{mode === "register" ? <>By joining, you agree to the <Link href="/safety#community" className="underline">community guidelines</Link>. No payment details needed.</> : "New to Office Buddy? Registration takes under two minutes."}</p>
    </form>
    <p className="mt-6 text-center text-sm text-ink/65">{mode === "login" ? "Don’t have an account?" : "Already a member?"} <Link className="font-bold text-ink underline underline-offset-4" href={mode === "login" ? "/register" : "/login"}>{mode === "login" ? "Join the community" : "Log in"}</Link></p>
    {mode === "register" && <div className="mt-8 grid grid-cols-3 gap-3 text-center text-[11px] font-semibold text-ink/60">{["Private by default", "Vadodara only", "Free forever"].map((text) => <span key={text} className="flex items-center justify-center gap-1"><Check size={13} className="text-forest" />{text}</span>)}</div>}
  </div>;
}
