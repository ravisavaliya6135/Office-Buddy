"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Bike, CalendarDays, CarFront, Clock3, MapPin, Repeat2, Users } from "lucide-react";
import { Avatar, Rating } from "@/components/ui";
import type { MatchedRide } from "@/lib/rides";
import { formatDate, formatTime, WEEKDAYS } from "@/lib/utils";

export function RideCard({ ride, index = 0 }: { ride: MatchedRide; index?: number }) {
  return <motion.article initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * .05, .25), duration: .45 }} className="card group overflow-hidden transition-shadow hover:shadow-[0_18px_50px_rgba(20,37,29,.09)]">
    <div className="p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3"><Avatar firstName={ride.driver.firstName} lastName={ride.driver.lastNameInitial} color={ride.driver.avatarColor} /><div><Link href={`/members/${ride.driver.id}`} className="text-sm font-bold hover:underline">{ride.driver.name}</Link><div className="mt-1"><Rating value={ride.rating} count={ride.ratingCount} /></div></div></div>
        <div className="text-right"><span className="badge bg-lime text-ink">{ride.matchScore}% match</span><p className="mt-2 text-[11px] font-semibold text-ink/45">Always free</p></div>
      </div>
      <Link href={`/rides/${ride.id}?date=${ride.instanceDate}`} className="mt-6 block">
        <div className="grid grid-cols-[18px_1fr] gap-x-3 gap-y-1">
          <div className="flex flex-col items-center pt-1"><span className="h-2.5 w-2.5 rounded-full border-[3px] border-forest" /><span className="h-7 border-l border-dashed border-ink/25" /><MapPin size={15} className="text-coral" /></div>
          <div><p className="text-lg font-bold tracking-tight">{ride.origin}</p><p className="mt-1 text-xs text-ink/45">{ride.originLandmark || "Exact pickup shared after acceptance"}</p><p className="mt-5 text-lg font-bold tracking-tight">{ride.destination}</p><p className="mt-1 text-xs text-ink/45">{ride.destinationLandmark || "Destination area"}</p></div>
        </div>
      </Link>
      <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-y border-ink/10 py-4 text-xs font-semibold text-ink/65">
        <span className="flex items-center gap-1.5"><Clock3 size={15} />{formatTime(ride.departureTime)}</span>
        <span className="flex items-center gap-1.5"><CalendarDays size={15} />{ride.recurrence === "weekly" ? formatDate(ride.instanceDate, { day: "numeric", month: "short" }) : formatDate(ride.instanceDate)}</span>
        <span className="flex items-center gap-1.5">{ride.vehicleType === "car" ? <CarFront size={16} /> : <Bike size={16} />}{ride.vehicleModel}</span>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <span className="badge bg-mist text-ink/70"><Users size={12} />{ride.seatsAvailable} {ride.seatsAvailable === 1 ? "seat" : "seats"} left</span>
          {ride.recurrence === "weekly" && <span className="badge bg-[#eee9ff] text-[#5d4c88]"><Repeat2 size={12} />{ride.weekdays.map((day) => WEEKDAYS[day]).join(", ")}</span>}
          {ride.originLandmarkMatch && <span className="badge bg-[#e2f6df] text-[#256332]">Pickup landmark match</span>}
          {ride.destinationLandmarkMatch && <span className="badge bg-[#e2f6df] text-[#256332]">Drop landmark match</span>}
        </div>
        <Link href={`/rides/${ride.id}?date=${ride.instanceDate}`} className="grid h-10 w-10 place-items-center rounded-full bg-ink text-white transition-transform group-hover:translate-x-1" aria-label={`View ${ride.origin} to ${ride.destination} ride`}><ArrowRight size={17} /></Link>
      </div>
    </div>
    <div className="flex items-center justify-between bg-ink/[.025] px-5 py-3 text-[11px] text-ink/50 sm:px-6"><span>{ride.pickupDistance < .2 ? "Exact pickup area" : `${ride.pickupDistance} km from your pickup`} · {ride.destinationDistance < .2 ? "Exact destination" : `${ride.destinationDistance} km from destination`}</span><span>{ride.timeDifference === 0 ? "Exact time" : `${ride.timeDifference} min difference`}</span></div>
  </motion.article>;
}
