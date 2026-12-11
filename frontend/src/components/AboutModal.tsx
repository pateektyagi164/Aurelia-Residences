"use client";

import React from "react";
import { Building2, Clock, Sparkles, X } from "lucide-react";

const CHARCOAL = "#141619";
const TRAVERTINE = "#E5DEC9";
const CHAMPAGNE = "#C5A059";

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookViewing?: () => void;
}

const TIMELINE = [
  { phase: "Q4 2026", title: "Private Pre-Launch Allocation", detail: "Priority selection across North & South Tower residences." },
  { phase: "Q3 2027", title: "Superstructure Top-Off", detail: "Completion of Level 15 sky crown & travertine facade." },
  { phase: "Q2 2028", title: "Interior Commissioning", detail: "Bespoke millwork, stone, and smart-home integration." },
  { phase: "Q4 2028", title: "Handover & Move-In", detail: "Private key ceremony and resident club opening." },
];

const AMENITIES = [
  "25m Heated Sky Reflection Pool & Sun Deck",
  "Private Residents' Salon & Temperature-Controlled Wine Vault",
  "Holistic Travertine Spa, Sauna & Movement Atelier",
  "24/7 White-Glove Concierge, Porte-Cochère & Valet",
];

export default function AboutModal({
  isOpen,
  onClose,
  onBookViewing,
}: AboutModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border p-6 shadow-2xl md:p-8"
        style={{
          backgroundColor: CHARCOAL,
          borderColor: "rgba(197, 160, 89, 0.45)",
          color: TRAVERTINE,
        }}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full p-1.5 opacity-70 transition-opacity hover:opacity-100"
          aria-label="Close about modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div
          className="text-[10px] font-semibold tracking-[0.24em] uppercase"
          style={{ color: CHAMPAGNE }}
        >
          Vanguard Estates · Architectural Monograph
        </div>
        <h2
          id="about-modal-title"
          className="mt-1 text-2xl font-semibold tracking-[0.12em] uppercase"
        >
          AURELIA RESIDENCES
        </h2>
        <p className="mt-1 text-xs italic opacity-80" style={{ color: CHAMPAGNE }}>
          Sculpted light above the skyline.
        </p>

        {/* Architecture */}
        <section className="mt-6">
          <h3 className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase opacity-80">
            <Building2 className="h-4 w-4" style={{ color: CHAMPAGNE }} />
            Architecture & Craft
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed opacity-80">
            Rising across two staggered towers—North Tower (15 levels) and South
            Tower (11 levels)—Aurelia Residences pairs floor-to-ceiling low-iron
            glass with cantilevered warm travertine slabs and champagne-gold
            architectural bronze. Every residence is oriented for uninterrupted
            skyline vistas and natural daylight.
          </p>
        </section>

        {/* Amenities */}
        <section className="mt-6">
          <h3 className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase opacity-80">
            <Sparkles className="h-4 w-4" style={{ color: CHAMPAGNE }} />
            Signature Amenities
          </h3>
          <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {AMENITIES.map((item) => (
              <li
                key={item}
                className="rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed"
                style={{
                  backgroundColor: "rgba(229, 222, 201, 0.04)",
                  borderColor: "rgba(229, 222, 201, 0.14)",
                }}
              >
                {item}
              </li>
            ))}
          </ul>
        </section>

        {/* Completion Timeline */}
        <section className="mt-6">
          <h3 className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase opacity-80">
            <Clock className="h-4 w-4" style={{ color: CHAMPAGNE }} />
            Completion Timeline
          </h3>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {TIMELINE.map((step) => (
              <div
                key={step.phase}
                className="rounded-xl border p-3.5"
                style={{
                  backgroundColor: "rgba(197, 160, 89, 0.06)",
                  borderColor: "rgba(197, 160, 89, 0.25)",
                }}
              >
                <div
                  className="text-[11px] font-semibold tracking-[0.18em] uppercase"
                  style={{ color: CHAMPAGNE }}
                >
                  {step.phase}
                </div>
                <div className="mt-0.5 text-xs font-semibold">{step.title}</div>
                <div className="mt-1 text-[11px] opacity-75">{step.detail}</div>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-7 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border px-5 py-2.5 text-xs font-medium tracking-[0.14em] uppercase transition-colors hover:bg-white/10"
            style={{ borderColor: "rgba(229, 222, 201, 0.25)" }}
          >
            Close
          </button>
          {onBookViewing && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookViewing();
              }}
              className="rounded-xl px-5 py-2.5 text-xs font-semibold tracking-[0.16em] uppercase"
              style={{ backgroundColor: CHAMPAGNE, color: CHARCOAL }}
            >
              Book a viewing
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
