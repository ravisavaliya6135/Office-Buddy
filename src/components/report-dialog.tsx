"use client";

import { FormEvent, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Flag, ShieldAlert, X } from "lucide-react";
import { Spinner } from "@/components/ui";

export function ReportDialog({ rideId, reportedUserId, label = "Report" }: { rideId?: string; reportedUserId?: string; label?: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("unsafe_behaviour");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setSuccess("");
    try {
      const response = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rideId, reportedUserId, reason, details }) });
      const data = await response.json();
      if (!response.ok) { setError(data.error ?? "Could not submit report"); return; }
      setSuccess(data.message ?? "Report submitted.");
      setDetails("");
    } catch {
      setError("Could not submit report. Please check your connection.");
    } finally {
      setBusy(false);
    }
  }
  return <>
    <button onClick={() => { setOpen(true); setError(""); setSuccess(""); }} className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink/50 hover:text-red-700"><Flag size={13} />{label}</button>
    <AnimatePresence>{open && <div className="modal-backdrop fixed inset-0 z-[70] grid place-items-end p-0 sm:place-items-center sm:p-5" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <motion.div role="dialog" aria-modal="true" aria-labelledby="report-title" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} className="modal-panel max-h-[92svh] w-full max-w-lg overflow-auto rounded-t-[28px] bg-paper p-6 shadow-2xl sm:rounded-[28px]">
        <div className="flex items-start justify-between"><div className="flex gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-red-100 text-red-700"><ShieldAlert size={21} /></span><div><h2 id="report-title" className="text-xl font-bold">Report a safety concern</h2><p className="muted mt-1 text-xs">Private and reviewed by the safety team.</p></div></div><button onClick={() => setOpen(false)} className="p-2" aria-label="Close report"><X size={20} /></button></div>
        {success ? <div className="mt-7 rounded-2xl bg-green-50 p-5 text-sm leading-6 text-green-900">{success}<button onClick={() => setOpen(false)} className="btn btn-primary mt-5 w-full">Done</button></div> : <form onSubmit={submit} className="mt-6 space-y-5">
          <div><label className="label" htmlFor="report-reason">What happened?</label><select id="report-reason" className="field" value={reason} onChange={(e) => setReason(e.target.value)}><option value="unsafe_behaviour">Unsafe driving or behaviour</option><option value="no_show">No-show or repeated cancellation</option><option value="asked_for_payment">Asked for payment</option><option value="harassment">Harassment or inappropriate messages</option><option value="false_listing">False or misleading listing</option><option value="other">Something else</option></select></div>
          <div><label className="label" htmlFor="report-details">Details</label><textarea id="report-details" className="field" minLength={20} maxLength={1000} required value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Share what happened, when it happened, and anything the review team should know (at least 20 characters)." /><p className="muted mt-2 text-[11px]">Your identity is not shared with the reported member. False reports may lead to account restrictions.</p></div>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <div className="rounded-xl bg-[#fff5da] p-3 text-xs leading-5 text-[#70591b]">If anyone is in immediate danger, call India’s emergency number <strong>112</strong> first. Office Buddy is not an emergency service.</div>
          <button className="btn btn-danger w-full" disabled={busy}>{busy ? <Spinner /> : <Flag size={16} />}Submit confidential report</button>
        </form>}
      </motion.div>
    </div>}</AnimatePresence>
  </>;
}
