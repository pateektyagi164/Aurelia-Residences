"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  Calendar,
  Compass,
  Eye,
  Layers,
  Maximize2,
  Sun,
} from "lucide-react";
import { ApartmentUnit, FloorData } from "@/data/buildingData";

const CHARCOAL = "#141619";
const TRAVERTINE = "#E5DEC9";
const CHAMPAGNE = "#C5A059";

interface ApartmentPlanProps {
  floor: FloorData;
  unit: ApartmentUnit;
  onBackToFloor: () => void;
  onBackToTower: () => void;
  onOpenTour?: () => void;
  onBookViewing?: () => void;
}

export default function ApartmentPlan({
  floor,
  unit,
  onBackToFloor,
  onBackToTower,
  onOpenTour,
  onBookViewing,
}: ApartmentPlanProps) {
  const [hoveredRoom, setHoveredRoom] = useState<string | null>(null);

  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(unit.price);

  return (
    <div
      className="min-h-screen w-full overflow-y-auto px-6 py-6 md:px-10 md:py-8"
      style={{ backgroundColor: CHARCOAL, color: TRAVERTINE }}
    >
      {/* Top Navigation Bar */}
      <header className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 border-b pb-5" style={{ borderColor: "rgba(229, 222, 201, 0.14)" }}>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackToFloor}
            className="flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium tracking-[0.14em] uppercase transition-colors hover:bg-white/10"
            style={{
              borderColor: "rgba(229, 222, 201, 0.25)",
              backgroundColor: "rgba(229, 222, 201, 0.04)",
            }}
          >
            <ArrowLeft className="h-3.5 w-3.5" style={{ color: CHAMPAGNE }} />
            Back to {floor.label}
          </button>

          <button
            type="button"
            onClick={onBackToTower}
            className="flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium tracking-[0.14em] uppercase transition-colors hover:bg-white/10"
            style={{
              borderColor: "rgba(229, 222, 201, 0.16)",
            }}
          >
            <Building2 className="h-3.5 w-3.5" style={{ color: CHAMPAGNE }} />
            3D Tower
          </button>
        </div>

        <div className="text-right">
          <div
            className="text-[10px] font-semibold tracking-[0.24em] uppercase"
            style={{ color: CHAMPAGNE }}
          >
            AURELIA RESIDENCES · {floor.tower} Tower
          </div>
          <div className="text-sm font-medium opacity-80">
            {floor.label} · Architectural Blueprint
          </div>
        </div>
      </header>

      {/* Main Blueprint & Specification Grid */}
      <div className="mx-auto mt-8 grid max-w-7xl gap-8 lg:grid-cols-12">
        {/* Left: Detailed Architectural Blueprint SVG */}
        <section
          className="rounded-2xl border p-6 lg:col-span-8"
          style={{
            backgroundColor: "#181b1f",
            borderColor: "rgba(197, 160, 89, 0.35)",
          }}
        >
          <div className="mb-4 flex items-center justify-between">
            <div>
              <span
                className="text-[10px] font-semibold tracking-[0.24em] uppercase"
                style={{ color: CHAMPAGNE }}
              >
                Floor Plan Plate
              </span>
              <h1 className="mt-0.5 text-2xl font-semibold tracking-wide">
                Residence {unit.code} — {unit.type}
              </h1>
            </div>
            <div className="hidden items-center gap-2 text-xs opacity-70 sm:flex">
              <Compass className="h-4 w-4" style={{ color: CHAMPAGNE }} />
              <span>North Orientation</span>
            </div>
          </div>

          <div
            className="relative overflow-hidden rounded-xl border p-4"
            style={{
              backgroundColor: "#111316",
              borderColor: "rgba(229, 222, 201, 0.14)",
            }}
          >
            <svg
              viewBox="0 0 100 100"
              className="mx-auto aspect-square w-full max-h-[540px]"
              role="img"
              aria-label={`Architectural blueprint for ${unit.code}`}
            >
              {/* Subtle Architectural Grid */}
              <defs>
                <pattern
                  id="blueprintGrid"
                  width="5"
                  height="5"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 5 0 L 0 0 0 5"
                    fill="none"
                    stroke="rgba(229, 222, 201, 0.06)"
                    strokeWidth="0.2"
                  />
                </pattern>
              </defs>
              <rect width="100" height="100" fill="url(#blueprintGrid)" />

              {/* Outer Residence Envelope */}
              <rect
                x="4"
                y="4"
                width="92"
                height="92"
                fill="none"
                stroke="rgba(229, 222, 201, 0.3)"
                strokeWidth="0.6"
                strokeDasharray="1.5 1"
              />

              {/* Rooms */}
              {unit.rooms.map((room) => {
                const isHovered = hoveredRoom === room.name;
                const isTerrace =
                  room.name.toLowerCase().includes("terrace") ||
                  room.name.toLowerCase().includes("loggia");

                return (
                  <g
                    key={room.name}
                    onMouseEnter={() => setHoveredRoom(room.name)}
                    onMouseLeave={() => setHoveredRoom(null)}
                    className="cursor-pointer transition-all"
                  >
                    <rect
                      x={room.x}
                      y={room.y}
                      width={room.w}
                      height={room.h}
                      fill={
                        isHovered
                          ? "rgba(197, 160, 89, 0.28)"
                          : isTerrace
                            ? "rgba(229, 222, 201, 0.05)"
                            : "rgba(197, 160, 89, 0.1)"
                      }
                      stroke={isHovered ? CHAMPAGNE : "rgba(229, 222, 201, 0.6)"}
                      strokeWidth={isHovered ? "0.9" : "0.55"}
                      strokeDasharray={isTerrace ? "1.2 0.8" : undefined}
                    />
                    <text
                      x={room.x + room.w / 2}
                      y={room.y + room.h / 2 - 1.6}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={isHovered ? CHAMPAGNE : TRAVERTINE}
                      fontSize="2.8"
                      fontWeight="600"
                    >
                      {room.name}
                    </text>
                    <text
                      x={room.x + room.w / 2}
                      y={room.y + room.h / 2 + 2.2}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="rgba(229, 222, 201, 0.72)"
                      fontSize="2.2"
                    >
                      {room.dimensions}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        {/* Right: Key Numbers, Room Schedule & Actions */}
        <aside className="flex flex-col gap-6 lg:col-span-4">
          {/* Pricing & Key Specs Card */}
          <div
            className="rounded-2xl border p-6"
            style={{
              backgroundColor: "rgba(229, 222, 201, 0.04)",
              borderColor: "rgba(229, 222, 201, 0.16)",
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs tracking-[0.18em] uppercase opacity-70">
                Offering Price
              </span>
              <span
                className="rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wider uppercase"
                style={{
                  backgroundColor:
                    unit.status === "Available"
                      ? "rgba(197, 160, 89, 0.18)"
                      : "rgba(229, 222, 201, 0.08)",
                  borderColor:
                    unit.status === "Available"
                      ? CHAMPAGNE
                      : "rgba(229, 222, 201, 0.25)",
                  color: unit.status === "Available" ? CHAMPAGNE : TRAVERTINE,
                }}
              >
                {unit.status}
              </span>
            </div>

            <div
              className="mt-2 text-3xl font-semibold tracking-tight"
              style={{ color: CHAMPAGNE }}
            >
              {formattedPrice}
            </div>

            <div
              className="my-5 h-px w-full"
              style={{ backgroundColor: "rgba(229, 222, 201, 0.12)" }}
            />

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl border p-3" style={{ borderColor: "rgba(229, 222, 201, 0.1)" }}>
                <div className="flex items-center gap-1.5 text-[11px] uppercase opacity-65">
                  <Maximize2 className="h-3.5 w-3.5" style={{ color: CHAMPAGNE }} />
                  Total Area
                </div>
                <div className="mt-1 font-semibold">
                  {unit.areaSqFt.toLocaleString()} sq ft
                </div>
              </div>

              <div className="rounded-xl border p-3" style={{ borderColor: "rgba(229, 222, 201, 0.1)" }}>
                <div className="flex items-center gap-1.5 text-[11px] uppercase opacity-65">
                  <BedDouble className="h-3.5 w-3.5" style={{ color: CHAMPAGNE }} />
                  Bedrooms
                </div>
                <div className="mt-1 font-semibold">{unit.bedrooms} Beds</div>
              </div>

              <div className="rounded-xl border p-3" style={{ borderColor: "rgba(229, 222, 201, 0.1)" }}>
                <div className="flex items-center gap-1.5 text-[11px] uppercase opacity-65">
                  <Bath className="h-3.5 w-3.5" style={{ color: CHAMPAGNE }} />
                  Bathrooms
                </div>
                <div className="mt-1 font-semibold">{unit.bathrooms} Baths</div>
              </div>

              <div className="rounded-xl border p-3" style={{ borderColor: "rgba(229, 222, 201, 0.1)" }}>
                <div className="flex items-center gap-1.5 text-[11px] uppercase opacity-65">
                  <Sun className="h-3.5 w-3.5" style={{ color: CHAMPAGNE }} />
                  Balconies
                </div>
                <div className="mt-1 font-semibold">
                  {unit.balconies} {unit.balconies === 1 ? "Terrace" : "Terraces"}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={onOpenTour}
                className="flex w-full items-center justify-center gap-2 rounded-xl border py-3 text-xs font-semibold tracking-[0.16em] uppercase transition-colors hover:bg-white/10"
                style={{
                  borderColor: CHAMPAGNE,
                  color: CHAMPAGNE,
                }}
              >
                <Eye className="h-4 w-4" />
                360° Room Tour
              </button>

              <button
                type="button"
                onClick={onBookViewing}
                className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-semibold tracking-[0.16em] uppercase transition-transform hover:scale-[1.01] active:scale-[0.99]"
                style={{
                  backgroundColor: CHAMPAGNE,
                  color: CHARCOAL,
                }}
              >
                <Calendar className="h-4 w-4" />
                Book a viewing
              </button>
            </div>
          </div>

          {/* Room Schedule Table */}
          <div
            className="rounded-2xl border p-6"
            style={{
              backgroundColor: "rgba(229, 222, 201, 0.03)",
              borderColor: "rgba(229, 222, 201, 0.14)",
            }}
          >
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase opacity-75">
              <Layers className="h-3.5 w-3.5" style={{ color: CHAMPAGNE }} />
              Room Dimensions
            </div>
            <ul className="mt-4 divide-y divide-white/10 text-xs">
              {unit.rooms.map((room) => (
                <li
                  key={room.name}
                  onMouseEnter={() => setHoveredRoom(room.name)}
                  onMouseLeave={() => setHoveredRoom(null)}
                  className="flex cursor-pointer items-center justify-between py-2.5 transition-colors"
                  style={{
                    color: hoveredRoom === room.name ? CHAMPAGNE : TRAVERTINE,
                  }}
                >
                  <span className="font-medium">{room.name}</span>
                  <span className="font-mono opacity-75">{room.dimensions}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
