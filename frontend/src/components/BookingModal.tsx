"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  Loader2,
  X,
} from "lucide-react";
import { ApartmentUnit, FloorData } from "@/data/buildingData";

const CHARCOAL = "#141619";
const TRAVERTINE = "#E5DEC9";
const CHAMPAGNE = "#C5A059";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  unit?: ApartmentUnit | null;
  floor?: FloorData | null;
}

export default function BookingModal({
  isOpen,
  onClose,
  unit,
  floor,
}: BookingModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle"
  );
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setStatus("idle");
    setErrorMessage("");
    if (unit) {
      setMessage(
        `I would like to schedule a private viewing for Residence ${unit.code} (${unit.type}).`
      );
    } else {
      setMessage("");
    }
  }, [isOpen, unit]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    try {
      const res = await fetch(`${API_BASE}/api/book-viewing`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          date,
          message,
          unit: unit ? `${unit.code} — ${unit.type}` : undefined,
          floor: floor ? `${floor.tower} Tower, ${floor.label}` : undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(
          data.error ?? "Unable to submit your viewing request. Please try again."
        );
      }

      setStatus("success");
      setName("");
      setEmail("");
      setPhone("");
      setDate("");
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Network error. Please verify the booking server is running."
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div
        className="relative w-full max-w-lg rounded-2xl border p-6 shadow-2xl md:p-8"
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
          aria-label="Close booking modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div
          className="text-[10px] font-semibold tracking-[0.24em] uppercase"
          style={{ color: CHAMPAGNE }}
        >
          Vanguard Estates · Private Gallery
        </div>
        <h2
          id="booking-modal-title"
          className="mt-1 text-2xl font-semibold tracking-wide"
        >
          Book a Private Viewing
        </h2>

        {unit && (
          <div
            className="mt-4 flex items-center justify-between rounded-xl border px-4 py-2.5 text-xs"
            style={{
              backgroundColor: "rgba(197, 160, 89, 0.12)",
              borderColor: "rgba(197, 160, 89, 0.4)",
            }}
          >
            <span className="flex items-center gap-2 font-medium">
              <Building2 className="h-4 w-4" style={{ color: CHAMPAGNE }} />
              Residence <strong style={{ color: CHAMPAGNE }}>{unit.code}</strong>
              {floor ? ` · ${floor.tower} Tower, ${floor.label}` : ""}
            </span>
            <span className="opacity-75">{unit.type}</span>
          </div>
        )}

        {status === "success" ? (
          <div className="mt-6 rounded-xl border p-6 text-center" style={{ borderColor: "rgba(197, 160, 89, 0.35)", backgroundColor: "rgba(197, 160, 89, 0.08)" }}>
            <CheckCircle2
              className="mx-auto h-10 w-10"
              style={{ color: CHAMPAGNE }}
            />
            <h3 className="mt-3 text-lg font-semibold">
              Viewing Request Confirmed
            </h3>
            <p className="mt-2 text-xs leading-relaxed opacity-80">
              A confirmation has been dispatched to your email. Our Vanguard
              Estates private sales advisor will reach out shortly.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 rounded-xl px-6 py-2.5 text-xs font-semibold tracking-[0.16em] uppercase"
              style={{ backgroundColor: CHAMPAGNE, color: CHARCOAL }}
            >
              Return to Aurelia
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[11px] font-medium tracking-[0.14em] uppercase opacity-75">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Vance"
                  className="w-full rounded-xl border bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
                  style={{ borderColor: "rgba(229, 222, 201, 0.2)" }}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium tracking-[0.14em] uppercase opacity-75">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="elena@example.com"
                  className="w-full rounded-xl border bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
                  style={{ borderColor: "rgba(229, 222, 201, 0.2)" }}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[11px] font-medium tracking-[0.14em] uppercase opacity-75">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (212) 555-0194"
                  className="w-full rounded-xl border bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
                  style={{ borderColor: "rgba(229, 222, 201, 0.2)" }}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium tracking-[0.14em] uppercase opacity-75">
                  Preferred Date
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
                  style={{ borderColor: "rgba(229, 222, 201, 0.2)" }}
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-medium tracking-[0.14em] uppercase opacity-75">
                Message
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share preferred viewing time or residence preferences..."
                className="w-full resize-none rounded-xl border bg-black/25 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
                style={{ borderColor: "rgba(229, 222, 201, 0.2)" }}
              />
            </div>

            {status === "error" && (
              <div className="flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-500/10 p-3 text-xs text-red-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={status === "loading"}
              className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-semibold tracking-[0.16em] uppercase transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60"
              style={{ backgroundColor: CHAMPAGNE, color: CHARCOAL }}
            >
              {status === "loading" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending Request...
                </>
              ) : (
                <>
                  <Calendar className="h-4 w-4" />
                  Confirm Viewing Request
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
