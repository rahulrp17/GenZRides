import React from "react";
import { Info, Timer, Receipt, XCircle, Route, Wallet } from "lucide-react";

const NOTES = [
  {
    icon: Route,
    title: "Minimum billing",
    text: "One-way trips bill at least 130 km/day; round trips 250 km/day (300 km/day for Bengaluru).",
  },
  {
    icon: Wallet,
    title: "Driver bata",
    text: "₹400/day from day one. One-way/drop: ₹600/day when total running exceeds 400 km. Round trip: ₹400/day always.",
  },
  {
    icon: Timer,
    title: "Waiting charge",
    text: "One-way only. After the driver arrives at pickup and waits over 30 min: ₹2.5/min (first 30 min free).",
  },
  {
    icon: Receipt,
    title: "Toll + permit",
    text: " Toll fee and interstate permit fee apply when applicable, at actuals.",
  },
  {
    icon: XCircle,
    title: "Post-arrival cancellation",
    text: "Cancelling after the driver arrives at pickup: ₹300.",
  },
];

/**
 * Shared fare/cancellation policy notes.
 *
 * One palette across the app now, so the dark glass branch is gone. The
 * `variant` prop is still accepted for backwards compatibility.
 */
const FareNotes = ({ compact = false }) => {
  return (
    <div className="relative overflow-hidden rounded-[8px] border border-ed-rule bg-white p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-ed-rule bg-ed-parchment">
          <Info size={15} className="text-ed-navy" />
        </span>
        <h3 className="font-editorial text-base font-bold tracking-[-0.01em] text-ed-ink">
          Fare notes
        </h3>
      </div>
      <ul
        className={`grid gap-3 ${compact ? "" : "sm:grid-cols-2 lg:grid-cols-3"}`}
      >
        {NOTES.map((n) => (
          <li
            key={n.title}
            className="flex gap-2.5 rounded-[6px] border border-ed-rule bg-ed-parchment/40 p-3.5"
          >
            <n.icon size={16} className="mt-0.5 shrink-0 text-ed-navy" />
            <p className="font-editorial-body text-xs leading-[1.7] text-ed-ink-soft">
              <span className="font-bold text-ed-ink">{n.title}: </span>
              {n.text}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default FareNotes;
