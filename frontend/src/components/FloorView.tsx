"use client";

import React, { useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  Maximize2,
  Sun,
} from "lucide-react";
import { ApartmentUnit, FloorData, UnitStatus } from "@/data/buildingData";

const CHARCOAL = "#141619";
const TRAVERTINE = "#E5DEC9";
const CHAMPAGNE = "#C5A059";

interface FloorViewProps {
  floor: FloorData;
  onSelectUnit: (unit: ApartmentUnit) => void;
  onBackToTower: () => void;
}

function getStatusStyles(status: UnitStatus) {
  switch (status) {
    case "Available":
      return {
        bg: "rgba(197, 160, 89, 0.18)",
        border: "rgba(197, 160, 89, 0.55)",
        text: CHAMPAGNE,
      };
    case "Reserved":
      return {
        bg: "rgba(229, 222, 201, 0.14)",
        border: "rgba(229, 222, 201, 0.35)",
        text: TRAVERTINE,
      };
    case "Sold":
      return {
        bg: "rgba(229, 222, 201, 0.06)",
        border: "rgba(229, 222, 201, 0.18)",
        text: "rgba(229, 222, 201, 0.45)",
      };
  }
}

interface UnitFootprint3DProps {
  unit: ApartmentUnit;
  offsetX: number;
  offsetZ: number;
  footprintWidth: number;
  footprintDepth: number;
  isHighlighted: boolean;
  onHover: (unit: ApartmentUnit | null) => void;
  onSelect: (unit: ApartmentUnit) => void;
}

function UnitFootprint3D({
  unit,
  offsetX,
  offsetZ,
  footprintWidth,
  footprintDepth,
  isHighlighted,
  onHover,
  onSelect,
}: UnitFootprint3DProps) {
  const scaleX = footprintWidth / 100;
  const scaleZ = footprintDepth / 100;

  return (
    <group
      position={[offsetX, 0, offsetZ]}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(unit);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHover(null);
        document.body.style.cursor = "auto";
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(unit);
      }}
    >
      {/* Unit base footprint slab */}
      <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
        <boxGeometry args={[footprintWidth, 0.24, footprintDepth]} />
        <meshStandardMaterial
          color={isHighlighted ? CHAMPAGNE : "#232830"}
          emissive={isHighlighted ? CHAMPAGNE : "#000000"}
          emissiveIntensity={isHighlighted ? 0.25 : 0}
          roughness={0.55}
          metalness={isHighlighted ? 0.4 : 0.15}
        />
      </mesh>

      {/* Extruded room volumes */}
      {unit.rooms.map((room) => {
        const rw = Math.max(room.w * scaleX - 0.18, 0.4);
        const rd = Math.max(room.h * scaleZ - 0.18, 0.4);
        const rx = (room.x + room.w / 2 - 50) * scaleX;
        const rz = (room.y + room.h / 2 - 50) * scaleZ;
        const isTerrace =
          room.name.toLowerCase().includes("terrace") ||
          room.name.toLowerCase().includes("loggia");
        const height = isTerrace ? 0.35 : 1.35;

        return (
          <mesh
            key={room.name}
            position={[rx, 0.24 + height / 2, rz]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[rw, height, rd]} />
            <meshStandardMaterial
              color={
                isHighlighted
                  ? isTerrace
                    ? "#d8b874"
                    : CHAMPAGNE
                  : isTerrace
                    ? "#3a4048"
                    : TRAVERTINE
              }
              emissive={isHighlighted ? CHAMPAGNE : "#141619"}
              emissiveIntensity={isHighlighted ? 0.28 : 0.05}
              roughness={isTerrace ? 0.65 : 0.45}
              metalness={isHighlighted ? 0.35 : 0.1}
              transparent
              opacity={isTerrace ? 0.8 : 0.94}
            />
          </mesh>
        );
      })}
    </group>
  );
}

export default function FloorView({
  floor,
  onSelectUnit,
  onBackToTower,
}: FloorViewProps) {
  const [hoveredUnit, setHoveredUnit] = useState<ApartmentUnit | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<ApartmentUnit | null>(
    floor.units[0] ?? null
  );

  const activeUnit = hoveredUnit ?? selectedUnit;

  // Arrange 2 or 3 apartments cleanly around a central elevator/lobby core
  const unitPlacements = useMemo(() => {
    const count = floor.units.length;
    if (count === 2) {
      return [
        { unit: floor.units[0], x: -7.4, z: 0, w: 12.2, d: 13.5 },
        { unit: floor.units[1], x: 7.4, z: 0, w: 12.2, d: 13.5 },
      ];
    }
    return [
      { unit: floor.units[0], x: -8.2, z: -2.2, w: 11.4, d: 11.4 },
      { unit: floor.units[1], x: 8.2, z: -2.2, w: 11.4, d: 11.4 },
      { unit: floor.units[2], x: 0, z: 9.2, w: 13.2, d: 8.6 },
    ];
  }, [floor.units]);

  return (
    <div
      className="relative h-screen w-screen overflow-hidden select-none"
      style={{ backgroundColor: CHARCOAL, color: TRAVERTINE }}
    >
      {/* 3D Extruded Floorplate Canvas */}
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 24, 22], fov: 40, near: 0.5, far: 200 }}
        onPointerMissed={() => setHoveredUnit(null)}
      >
        <color attach="background" args={[CHARCOAL]} />
        <ambientLight intensity={0.65} color="#f5ede0" />
        <directionalLight
          position={[18, 32, 16]}
          intensity={1.9}
          color="#fff1d6"
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        <directionalLight
          position={[-16, 20, -14]}
          intensity={0.7}
          color="#8ba6c7"
        />

        {/* Floorplate Structural Base */}
        <mesh position={[0, -0.25, 1.5]} receiveShadow>
          <boxGeometry args={[32, 0.4, 28]} />
          <meshStandardMaterial color="#1a1d22" roughness={0.85} />
        </mesh>

        {/* Central Elevator & Lobby Core */}
        <mesh position={[0, 0.55, -2.2]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 1.1, 5.2]} />
          <meshStandardMaterial
            color="#2b3038"
            metalness={0.45}
            roughness={0.4}
          />
        </mesh>

        {/* Extruded Apartment Footprints */}
        {unitPlacements.map(({ unit, x, z, w, d }) => {
          const isHighlighted =
            activeUnit?.id === unit.id;
          return (
            <UnitFootprint3D
              key={unit.id}
              unit={unit}
              offsetX={x}
              offsetZ={z}
              footprintWidth={w}
              footprintDepth={d}
              isHighlighted={isHighlighted}
              onHover={setHoveredUnit}
              onSelect={(u) => {
                setSelectedUnit(u);
                onSelectUnit(u);
              }}
            />
          );
        })}

        <OrbitControls
          makeDefault
          target={[0, 0, 1.5]}
          enableDamping
          dampingFactor={0.06}
          minDistance={14}
          maxDistance={48}
          minPolarAngle={0.15}
          maxPolarAngle={Math.PI / 2 - 0.12}
        />
      </Canvas>

      {/* Top Navigation Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-5 md:px-10">
        <div className="pointer-events-auto flex items-center gap-4">
          <button
            type="button"
            onClick={onBackToTower}
            className="flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium tracking-[0.14em] uppercase transition-colors hover:bg-white/10"
            style={{
              borderColor: "rgba(229, 222, 201, 0.25)",
              backgroundColor: "rgba(20, 22, 25, 0.8)",
            }}
          >
            <ArrowLeft className="h-3.5 w-3.5" style={{ color: CHAMPAGNE }} />
            3D Tower
          </button>

          <div>
            <div
              className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.22em] uppercase"
              style={{ color: CHAMPAGNE }}
            >
              <Building2 className="h-3 w-3" />
              {floor.tower} Tower · Floorplate
            </div>
            <h1 className="text-lg font-semibold tracking-[0.12em] uppercase md:text-xl">
              {floor.label}
            </h1>
          </div>
        </div>

        <div
          className="pointer-events-auto hidden rounded-full border px-4 py-2 text-[11px] tracking-[0.16em] uppercase backdrop-blur-md sm:block"
          style={{
            backgroundColor: "rgba(20, 22, 25, 0.78)",
            borderColor: "rgba(229, 222, 201, 0.16)",
          }}
        >
          {floor.units.length} Residences on Level · Tap a footprint to inspect
        </div>
      </header>

      {/* Left Residence Selector List */}
      <aside
        className="fixed left-6 top-28 z-20 w-72 rounded-2xl border p-4 backdrop-blur-md md:left-10"
        style={{
          backgroundColor: "rgba(20, 22, 25, 0.84)",
          borderColor: "rgba(229, 222, 201, 0.16)",
        }}
      >
        <div className="text-[11px] font-semibold tracking-[0.2em] uppercase opacity-75">
          Residences on {floor.label}
        </div>
        <div className="mt-3 space-y-2">
          {floor.units.map((unit) => {
            const isSelected = activeUnit?.id === unit.id;
            const badge = getStatusStyles(unit.status);

            return (
              <button
                key={unit.id}
                type="button"
                onMouseEnter={() => setHoveredUnit(unit)}
                onMouseLeave={() => setHoveredUnit(null)}
                onClick={() => onSelectUnit(unit)}
                className="w-full rounded-xl border p-3 text-left transition-all"
                style={{
                  backgroundColor: isSelected
                    ? "rgba(197, 160, 89, 0.16)"
                    : "rgba(229, 222, 201, 0.03)",
                  borderColor: isSelected
                    ? CHAMPAGNE
                    : "rgba(229, 222, 201, 0.12)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-sm font-semibold tracking-wider"
                    style={{ color: CHAMPAGNE }}
                  >
                    {unit.code}
                  </span>
                  <span
                    className="rounded-full border px-2 py-0.5 text-[10px] font-medium"
                    style={{
                      backgroundColor: badge.bg,
                      borderColor: badge.border,
                      color: badge.text,
                    }}
                  >
                    {unit.status}
                  </span>
                </div>
                <div className="mt-1 text-xs font-medium">{unit.type}</div>
                <div className="mt-1 text-[11px] opacity-65">
                  {unit.areaSqFt.toLocaleString()} sq ft · {unit.bedrooms} Bed ·{" "}
                  {unit.bathrooms} Bath
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Floating Highlighted Apartment Card */}
      {activeUnit && (
        <div
          className="fixed bottom-6 right-6 z-20 w-84 rounded-2xl border p-5 shadow-2xl backdrop-blur-md md:bottom-8 md:right-10"
          style={{
            backgroundColor: "rgba(20, 22, 25, 0.9)",
            borderColor: "rgba(197, 160, 89, 0.5)",
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span
                className="text-[11px] font-semibold tracking-[0.22em] uppercase"
                style={{ color: CHAMPAGNE }}
              >
                Unit {activeUnit.code}
              </span>
              <h2 className="mt-1 text-lg font-semibold leading-snug">
                {activeUnit.type}
              </h2>
            </div>

            {(() => {
              const badge = getStatusStyles(activeUnit.status);
              return (
                <span
                  className="shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase"
                  style={{
                    backgroundColor: badge.bg,
                    borderColor: badge.border,
                    color: badge.text,
                  }}
                >
                  {activeUnit.status}
                </span>
              );
            })()}
          </div>

          <div
            className="my-4 h-px w-full"
            style={{ backgroundColor: "rgba(229, 222, 201, 0.12)" }}
          />

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-2 opacity-85">
              <Maximize2 className="h-3.5 w-3.5" style={{ color: CHAMPAGNE }} />
              <span>{activeUnit.areaSqFt.toLocaleString()} sq ft</span>
            </div>
            <div className="flex items-center gap-2 opacity-85">
              <BedDouble className="h-3.5 w-3.5" style={{ color: CHAMPAGNE }} />
              <span>{activeUnit.bedrooms} Bedrooms</span>
            </div>
            <div className="flex items-center gap-2 opacity-85">
              <Bath className="h-3.5 w-3.5" style={{ color: CHAMPAGNE }} />
              <span>{activeUnit.bathrooms} Bathrooms</span>
            </div>
            <div className="flex items-center gap-2 opacity-85">
              <Sun className="h-3.5 w-3.5" style={{ color: CHAMPAGNE }} />
              <span>
                {activeUnit.balconies}{" "}
                {activeUnit.balconies === 1 ? "Balcony" : "Balconies"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectUnit(activeUnit)}
            className="mt-5 flex w-full items-center justify-center rounded-xl py-2.5 text-xs font-semibold tracking-[0.16em] uppercase transition-transform hover:scale-[1.01] active:scale-[0.99]"
            style={{
              backgroundColor: CHAMPAGNE,
              color: CHARCOAL,
            }}
          >
            Open Apartment Blueprint
          </button>
        </div>
      )}
    </div>
  );
}
