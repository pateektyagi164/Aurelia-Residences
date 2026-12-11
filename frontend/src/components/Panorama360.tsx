"use client";

import React, { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Compass, Eye, X } from "lucide-react";
import { ApartmentUnit } from "@/data/buildingData";

const CHARCOAL = "#141619";
const TRAVERTINE = "#E5DEC9";
const CHAMPAGNE = "#C5A059";

export interface PanoramaRoomOption {
  id: string;
  label: string;
  texturePath: string;
  subtitle: string;
}

const ROOM_PANORAMAS: PanoramaRoomOption[] = [
  {
    id: "living",
    label: "Living + Kitchen",
    texturePath: "/panoramas/living-kitchen.png",
    subtitle: "Double-aspect corner salon & travertine island",
  },
  {
    id: "bedroom",
    label: "Primary Bedroom",
    texturePath: "/panoramas/primary-bedroom.png",
    subtitle: "Private sanctuary with skyline glazing",
  },
  {
    id: "balcony",
    label: "Sky Balcony",
    texturePath: "/panoramas/sky-balcony.png",
    subtitle: "Cantilevered outdoor terrace above the city",
  },
];

function createFallbackTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#1c2026");
    grad.addColorStop(0.5, "#2b2f36");
    grad.addColorStop(1, "#141619");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);
    ctx.strokeStyle = CHAMPAGNE;
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, 976, 464);
    ctx.fillStyle = TRAVERTINE;
    ctx.font = "28px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, 512, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function EquirectangularSphere({
  texturePath,
  label,
}: {
  texturePath: string;
  label: string;
}) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();

    loader.load(
      texturePath,
      (loaded) => {
        if (!active) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.mapping = THREE.EquirectangularReflectionMapping;
        loaded.needsUpdate = true;
        setTexture(loaded);
      },
      undefined,
      () => {
        if (!active) return;
        setTexture(createFallbackTexture(label));
      }
    );

    return () => {
      active = false;
    };
  }, [texturePath, label]);

  if (!texture) return null;

  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[50, 64, 32]} />
      <meshBasicMaterial map={texture} side={THREE.BackSide} />
    </mesh>
  );
}

interface Panorama360Props {
  unit?: ApartmentUnit;
  onExit: () => void;
}

export default function Panorama360({ unit, onExit }: Panorama360Props) {
  const [activeRoom, setActiveRoom] = useState<PanoramaRoomOption>(
    ROOM_PANORAMAS[0]
  );

  return (
    <div
      className="fixed inset-0 z-50 h-screen w-screen overflow-hidden select-none"
      style={{ backgroundColor: CHARCOAL, color: TRAVERTINE }}
    >
      {/* 360° Inverted Sphere Canvas */}
      <Canvas camera={{ position: [0, 0, 0.1], fov: 72, near: 0.05, far: 120 }}>
        <EquirectangularSphere
          texturePath={activeRoom.texturePath}
          label={activeRoom.label}
        />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.06}
          rotateSpeed={-0.45}
          target={[0, 0, 0]}
        />
      </Canvas>

      {/* Top Overlay: Residence Info, Room Switcher Tabs & Exit Button */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-4 px-6 py-5 md:px-10">
        <div className="pointer-events-auto">
          <div
            className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.24em] uppercase"
            style={{ color: CHAMPAGNE }}
          >
            <Eye className="h-3.5 w-3.5" />
            360° Interior Tour {unit ? `· ${unit.code}` : ""}
          </div>
          <h2 className="mt-0.5 text-lg font-semibold tracking-wide">
            {activeRoom.label}
          </h2>
          <p className="text-xs opacity-70">{activeRoom.subtitle}</p>
        </div>

        {/* Room Switcher Tabs */}
        <div
          className="pointer-events-auto flex items-center gap-1 rounded-full border p-1 backdrop-blur-md"
          style={{
            backgroundColor: "rgba(20, 22, 25, 0.82)",
            borderColor: "rgba(229, 222, 201, 0.18)",
          }}
        >
          {ROOM_PANORAMAS.map((room) => {
            const isActive = room.id === activeRoom.id;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => setActiveRoom(room)}
                className="rounded-full px-4 py-1.5 text-xs font-medium tracking-[0.12em] uppercase transition-colors"
                style={{
                  backgroundColor: isActive ? CHAMPAGNE : "transparent",
                  color: isActive ? CHARCOAL : TRAVERTINE,
                }}
              >
                {room.label}
              </button>
            );
          })}
        </div>

        {/* Exit 360° Tour Button */}
        <button
          type="button"
          onClick={onExit}
          className="pointer-events-auto flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold tracking-[0.14em] uppercase backdrop-blur-md transition-colors hover:bg-white/10"
          style={{
            backgroundColor: "rgba(20, 22, 25, 0.85)",
            borderColor: "rgba(197, 160, 89, 0.55)",
            color: CHAMPAGNE,
          }}
        >
          <X className="h-4 w-4" />
          Exit 360° Tour
        </button>
      </header>

      {/* Bottom Look-Around Hint */}
      <div
        className="pointer-events-none fixed bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border px-4 py-1.5 text-[10px] tracking-[0.18em] uppercase opacity-80 backdrop-blur-sm"
        style={{
          backgroundColor: "rgba(20, 22, 25, 0.72)",
          borderColor: "rgba(229, 222, 201, 0.16)",
        }}
      >
        <Compass className="h-3.5 w-3.5" style={{ color: CHAMPAGNE }} />
        Drag or swipe to look 360° around the space
      </div>
    </div>
  );
}
