"use client";

import { FormEvent, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Star, X } from "lucide-react";
import { Spinner } from "@/components/ui";

export type ReviewTarget = { rideId: string; revieweeId: string; name: string; route: string };

function ReviewForm({ target, onClose, onSaved }: { target: ReviewTarget; onClose: () => void; onSaved: () => void }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    const response = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rideId: target.rideId, revieweeId: target.revieweeId, rating, comment }) });
    const data = await response.json(); setBusy(false);
    if (!response.ok) { setError(data.error ?? "Could not save review"); return; }
    onSaved(); onClose();
  }
  return <motion.div role="dialog" aria-modal="true" aria-labelledby="review-title" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} className="modal-panel w-full max-w-lg rounded-t-[28px] bg-paper p-6 sm:rounded-[28px]">
    <div className="flex items-start justify-between"><div><p className="eyebrow text-forest">Ride reflection</p><h2 id="review-title" className="mt-2 text-2xl font-bold tracking-tight">How was {target.name}?</h2><p className="muted mt-2 text-xs">{target.route}</p></div><button onClick={onClose} className="p-2" aria-label="Close review"><X size={20} /></button></div>
    <form onSubmit={submit} className="mt-7 space-y-6"><fieldset><legend className="label">Your rating</legend><div className="flex gap-2">{[1,2,3,4,5].map((value) => <button type="button" key={value} onClick={() => setRating(value)} className="rounded-xl p-1 transition-transform hover:scale-110" aria-label={`${value} star${value > 1 ? "s" : ""}`} aria-pressed={rating === value}><Star size={32} className={value <= rating ? "fill-[#e8a629] text-[#e8a629]" : "text-ink/20"} /></button>)}</div><p className="muted mt-2 text-xs">{["","Needs improvement","Below expectations","Okay","Good experience","Excellent ride buddy"][rating]}</p></fieldset>
      <div><label className="label" htmlFor="review-comment">Help the community with specifics</label><textarea id="review-comment" className="field" minLength={10} maxLength={600} required value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Was the pickup clear? Did they arrive on time? Was the ride respectful and safe?" /><p className="muted mt-1 text-right text-[11px]">{comment.length}/600</p></div>
      <p className="rounded-xl bg-mist p-3 text-xs leading-5 text-ink/55">Reviews are public on the member’s profile. Keep them honest, respectful and free of phone numbers or private addresses.</p>{error && <p role="alert" className="text-sm text-red-700">{error}</p>}<button className="btn btn-primary w-full" disabled={busy}>{busy ? <Spinner /> : <Star size={16} />}Publish review</button>
    </form>
  </motion.div>;
}

export function ReviewDialog({ target, onClose, onSaved }: { target: ReviewTarget | null; onClose: () => void; onSaved: () => void }) {
  return <AnimatePresence>{target && <div className="modal-backdrop fixed inset-0 z-[70] grid place-items-end sm:place-items-center sm:p-5" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><ReviewForm key={`${target.rideId}:${target.revieweeId}`} target={target} onClose={onClose} onSaved={onSaved} /></div>}</AnimatePresence>;
}
