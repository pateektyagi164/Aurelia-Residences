"use client";

import React, { Suspense, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  Loader,
  OrbitControls,
} from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  Building2,
  Calendar,
  Compass,
  Layers,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Sunset,
  X,
} from "lucide-react";
import {
  FloorData,
  NORTH_TOWER_FLOORS,
  SOUTH_TOWER_FLOORS,
  TowerName,
} from "@/data/buildingData";
import AboutModal from "@/components/AboutModal";

const CHARCOAL = "#141619";
const TRAVERTINE = "#E5DEC9";
const CHAMPAGNE = "#C5A059";

type LightingMode = "day" | "sunset" | "night";

interface LightingPreset {
  label: string;
  sky: string;
  fog: string;
  ambientIntensity: number;
  ambientColor: string;
  sunPosition: [number, number, number];
  sunIntensity: number;
  sunColor: string;
  fillIntensity: number;
  fillColor: string;
  windowGlowColor: string;
  windowGlowIntensity: number;
}

const LIGHTING_PRESETS: Record<LightingMode, LightingPreset> = {
  day: {
    label: "Day",
    sky: "#9db4c9",
    fog: "#9db4c9",
    ambientIntensity: 0.85,
    ambientColor: "#ffffff",
    sunPosition: [45, 78, 42],
    sunIntensity: 2.5,
    sunColor: "#fffdf5",
    fillIntensity: 0.75,
    fillColor: "#c8dcf2",
    windowGlowColor: "#26323c",
    windowGlowIntensity: 0.04,
  },
  sunset: {
    label: "Sunset",
    sky: "#271f26",
    fog: "#271f26",
    ambientIntensity: 0.5,
    ambientColor: "#f7d5b5",
    sunPosition: [-58, 22, 36],
    sunIntensity: 2.2,
    sunColor: "#ffba75",
    fillIntensity: 0.65,
    fillColor: "#8a7ba8",
    windowGlowColor: "#f0b965",
    windowGlowIntensity: 0.14,
  },
  night: {
    label: "Night",
    sky: "#141619",
    fog: "#141619",
    ambientIntensity: 0.34,
    ambientColor: "#b8c7de",
    sunPosition: [36, 58, -32],
    sunIntensity: 1.05,
    sunColor: "#89addb",
    fillIntensity: 0.55,
    fillColor: "#4f678a",
    windowGlowColor: "#f5c26b",
    windowGlowIntensity: 0.28,
  },
};

const HERO_CAMERA = {
  pos: new THREE.Vector3(44, 34, 54),
  target: new THREE.Vector3(0, 20, 0),
};

const AERIAL_CAMERA = {
  pos: new THREE.Vector3(24, 72, 46),
  target: new THREE.Vector3(0, 14, 0),
};

interface CameraGoal {
  position: THREE.Vector3;
  target: THREE.Vector3;
  id: number;
}

function CameraRig({
  goal,
  controlsRef,
}: {
  goal: CameraGoal | null;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const activeGoalId = useRef<number | null>(null);
  const isAnimating = useRef(false);

  useFrame((_, delta) => {
    if (!goal || !controlsRef.current) return;

    if (activeGoalId.current !== goal.id) {
      activeGoalId.current = goal.id;
      isAnimating.current = true;
    }

    if (!isAnimating.current) return;

    const alpha = 1 - Math.exp(-4.5 * delta);
    camera.position.lerp(goal.position, alpha);
    controlsRef.current.target.lerp(goal.target, alpha);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(goal.position) < 0.18 &&
      controlsRef.current.target.distanceTo(goal.target) < 0.18
    ) {
      isAnimating.current = false;
    }
  });

  return null;
}

interface InteractiveFloorProps {
  floor: FloorData;
  width: number;
  depth: number;
  isHovered: boolean;
  isSelected: boolean;
  lighting: LightingPreset;
  onHover: (floor: FloorData | null) => void;
  onSelect: (floor: FloorData) => void;
}

function InteractiveFloor({
  floor,
  width,
  depth,
  isHovered,
  isSelected,
  lighting,
  onHover,
  onSelect,
}: InteractiveFloorProps) {
  const active = isHovered || isSelected;
  const glassHeight = 3.05;
  const slabHeight = 0.42;

  return (
    <group position={[0, floor.elevationY, 0]}>
      {/* Main glass curtain wall volume */}
      <mesh
        castShadow
        receiveShadow
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(floor);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          onHover(null);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(floor);
        }}
      >
        <boxGeometry args={[width, glassHeight, depth]} />
        <meshPhysicalMaterial
          color={active ? CHAMPAGNE : "#26323c"}
          emissive={active ? CHAMPAGNE : lighting.windowGlowColor}
          emissiveIntensity={
            isSelected
              ? 0.62
              : isHovered
                ? 0.42
                : lighting.windowGlowIntensity
          }
          metalness={active ? 0.45 : 0.72}
          roughness={active ? 0.22 : 0.16}
          transmission={active ? 0.15 : 0.25}
          transparent
          opacity={active ? 0.95 : 0.88}
        />
      </mesh>

      {/* Limestone / travertine floor slab & cantilevered balcony edge */}
      <mesh
        position={[0, -glassHeight / 2 - slabHeight / 2 + 0.08, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width + 1.15, slabHeight, depth + 1.15]} />
        <meshStandardMaterial
          color={active ? CHAMPAGNE : TRAVERTINE}
          emissive={active ? CHAMPAGNE : "#000000"}
          emissiveIntensity={isSelected ? 0.35 : isHovered ? 0.22 : 0}
          roughness={0.55}
          metalness={active ? 0.35 : 0.08}
        />
      </mesh>

      {/* Architectural corner mullions */}
      {[
        [-width / 2, -depth / 2],
        [width / 2, -depth / 2],
        [-width / 2, depth / 2],
        [width / 2, depth / 2],
      ].map(([mx, mz], idx) => (
        <mesh key={idx} position={[mx, 0, mz]} castShadow>
          <boxGeometry args={[0.35, glassHeight + 0.1, 0.35]} />
          <meshStandardMaterial
            color={active ? CHAMPAGNE : "#2b2f36"}
            metalness={0.6}
            roughness={0.35}
          />
        </mesh>
      ))}
    </group>
  );
}

interface TowerProps {
  floors: FloorData[];
  position: [number, number, number];
  rotationY: number;
  width: number;
  depth: number;
  hoveredFloor: FloorData | null;
  selectedFloor: FloorData | null;
  lighting: LightingPreset;
  onHover: (floor: FloorData | null) => void;
  onSelect: (floor: FloorData) => void;
}

function Tower({
  floors,
  position,
  rotationY,
  width,
  depth,
  hoveredFloor,
  selectedFloor,
  lighting,
  onHover,
  onSelect,
}: TowerProps) {
  const topFloor = floors[floors.length - 1];
  const crownY = (topFloor?.elevationY ?? 36) + 2.2;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {floors.map((floor) => (
        <InteractiveFloor
          key={`${floor.tower}-${floor.level}`}
          floor={floor}
          width={width}
          depth={depth}
          isHovered={
            hoveredFloor?.tower === floor.tower &&
            hoveredFloor?.level === floor.level
          }
          isSelected={
            selectedFloor?.tower === floor.tower &&
            selectedFloor?.level === floor.level
          }
          lighting={lighting}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}

      {/* Rooftop architectural crown & sky pergola */}
      <group position={[0, crownY, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[width + 0.8, 0.6, depth + 0.8]} />
          <meshStandardMaterial color={TRAVERTINE} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.9, 0]} castShadow>
          <boxGeometry args={[width * 0.65, 1.2, depth * 0.65]} />
          <meshStandardMaterial
            color="#1c2026"
            metalness={0.5}
            roughness={0.4}
          />
        </mesh>
        <mesh position={[0, 1.58, 0]}>
          <boxGeometry args={[width * 0.68, 0.14, depth * 0.68]} />
          <meshStandardMaterial
            color={CHAMPAGNE}
            emissive={CHAMPAGNE}
            emissiveIntensity={0.28}
            metalness={0.8}
            roughness={0.25}
          />
        </mesh>
      </group>
    </group>
  );
}

function GreeneryBlock({
  position,
  scale = [1, 1, 1],
}: {
  position: [number, number, number];
  scale?: [number, number, number];
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.7, 3.4]} />
        <meshStandardMaterial color={TRAVERTINE} roughness={0.7} />
      </mesh>
      <mesh position={[-0.5, 1.5, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 1.8, 1.5]} />
        <meshStandardMaterial color="#2c402e" roughness={0.85} />
      </mesh>
      <mesh position={[0.6, 1.9, 0.4]} castShadow receiveShadow>
        <boxGeometry args={[1.3, 2.6, 1.3]} />
        <meshStandardMaterial color="#364f38" roughness={0.85} />
      </mesh>
      <mesh position={[0.1, 1.2, 0.6]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 1.2, 1.1]} />
        <meshStandardMaterial color="#233325" roughness={0.9} />
      </mesh>
    </group>
  );
}

function SiteArchitecture({ lighting }: { lighting: LightingPreset }) {
  return (
    <group>
      {/* Expansive ground plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.05, 0]}
        receiveShadow
      >
        <planeGeometry args={[280, 280]} />
        <meshStandardMaterial color="#121417" roughness={0.92} metalness={0.05} />
      </mesh>

      {/* Landscaped plaza base */}
      <mesh position={[0, 0.35, 0]} receiveShadow>
        <boxGeometry args={[62, 0.7, 46]} />
        <meshStandardMaterial color="#1b1f24" roughness={0.8} />
      </mesh>

      {/* Podium deck */}
      <mesh position={[0.5, 2.85, 0.5]} castShadow receiveShadow>
        <boxGeometry args={[42, 4.3, 26]} />
        <meshStandardMaterial color={TRAVERTINE} roughness={0.62} />
      </mesh>

      {/* Podium recessed glass colonnade */}
      <mesh position={[0.5, 2.4, 0.5]}>
        <boxGeometry args={[40.2, 3.1, 24.2]} />
        <meshStandardMaterial
          color="#202a33"
          emissive={lighting.windowGlowColor}
          emissiveIntensity={lighting.windowGlowIntensity * 0.9}
          metalness={0.75}
          roughness={0.18}
        />
      </mesh>

      {/* Champagne gold podium trim */}
      <mesh position={[0.5, 5.05, 0.5]}>
        <boxGeometry args={[42.4, 0.22, 26.4]} />
        <meshStandardMaterial
          color={CHAMPAGNE}
          metalness={0.85}
          roughness={0.22}
        />
      </mesh>

      {/* Reflection pool */}
      <group position={[0, 0.72, 17.5]}>
        <mesh receiveShadow>
          <boxGeometry args={[34, 0.25, 9]} />
          <meshStandardMaterial color={TRAVERTINE} roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[32.6, 7.6]} />
          <meshStandardMaterial
            color="#0f2029"
            metalness={0.92}
            roughness={0.06}
          />
        </mesh>
      </group>

      {/* Sculpted greenery blocks */}
      <GreeneryBlock position={[-24, 0.7, 14]} scale={[1.1, 1.1, 1.1]} />
      <GreeneryBlock position={[-24, 0.7, 3]} scale={[0.9, 1.25, 0.9]} />
      <GreeneryBlock position={[-24, 0.7, -9]} scale={[1.0, 0.95, 1.0]} />
      <GreeneryBlock position={[25, 0.7, 15]} scale={[1.15, 1.2, 1.15]} />
      <GreeneryBlock position={[25, 0.7, 2]} scale={[0.95, 1.0, 0.95]} />
      <GreeneryBlock position={[25, 0.7, -10]} scale={[1.05, 1.3, 1.05]} />
      <GreeneryBlock position={[-11, 0.7, -17]} scale={[1.2, 1.1, 1.0]} />
      <GreeneryBlock position={[11, 0.7, -17]} scale={[1.2, 1.1, 1.0]} />
    </group>
  );
}

interface Scene3DProps {
  onViewFloorPlan?: (floor: FloorData) => void;
  onBookViewing?: () => void;
}

export default function Scene3D({
  onViewFloorPlan,
  onBookViewing,
}: Scene3DProps) {
  const [selectedTower, setSelectedTower] = useState<TowerName>("North");
  const [hoveredFloor, setHoveredFloor] = useState<FloorData | null>(null);
  const [selectedFloor, setSelectedFloor] = useState<FloorData | null>(
    NORTH_TOWER_FLOORS[7]
  );
  const [lightingMode, setLightingMode] = useState<LightingMode>("night");
  const [cameraGoal, setCameraGoal] = useState<CameraGoal | null>(null);
  const [isMobilePickerOpen, setIsMobilePickerOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const lighting = LIGHTING_PRESETS[lightingMode];
  const activeFloor = hoveredFloor ?? selectedFloor;

  const towerFloors = useMemo(() => {
    const list =
      selectedTower === "North" ? NORTH_TOWER_FLOORS : SOUTH_TOWER_FLOORS;
    return [...list].reverse();
  }, [selectedTower]);

  const availableUnitsCount = useMemo(() => {
    if (!activeFloor) return 0;
    return activeFloor.units.filter((u) => u.status === "Available").length;
  }, [activeFloor]);

  const handleSelectFloor = (floor: FloorData) => {
    setSelectedFloor(floor);
    setSelectedTower(floor.tower);
    setIsMobilePickerOpen(false);

    const towerX = floor.tower === "North" ? -9.5 : 10;
    const towerZ = floor.tower === "North" ? -4.5 : 4.5;
    setCameraGoal({
      id: Date.now(),
      target: new THREE.Vector3(towerX * 0.4, floor.elevationY, towerZ * 0.4),
      position: new THREE.Vector3(
        towerX + 34,
        Math.max(floor.elevationY + 12, 16),
        towerZ + 38
      ),
    });
  };

  const resetToHero = () => {
    setCameraGoal({
      id: Date.now(),
      position: HERO_CAMERA.pos.clone(),
      target: HERO_CAMERA.target.clone(),
    });
  };

  const switchToAerial = () => {
    setCameraGoal({
      id: Date.now(),
      position: AERIAL_CAMERA.pos.clone(),
      target: AERIAL_CAMERA.target.clone(),
    });
  };

  return (
    <div
      className="relative h-screen w-screen overflow-hidden select-none"
      style={{ backgroundColor: CHARCOAL, color: TRAVERTINE }}
    >
      {/* Full-Screen 3D Canvas */}
      <Canvas
        shadows
        dpr={[1, 2]}
        className="touch-none"
        camera={{ position: [44, 34, 54], fov: 42, near: 0.5, far: 300 }}
        onPointerMissed={() => setHoveredFloor(null)}
      >
        <color attach="background" args={[lighting.sky]} />
        <fog attach="fog" args={[lighting.fog, 95, 220]} />

        <Suspense fallback={null}>
          {/* Dynamic Lighting */}
          <ambientLight
            intensity={lighting.ambientIntensity}
            color={lighting.ambientColor}
          />
          <directionalLight
            position={lighting.sunPosition}
            intensity={lighting.sunIntensity}
            color={lighting.sunColor}
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-camera-left={-45}
            shadow-camera-right={45}
            shadow-camera-top={65}
            shadow-camera-bottom={-15}
          />
          <directionalLight
            position={[-40, 28, -32]}
            intensity={lighting.fillIntensity}
            color={lighting.fillColor}
          />

          <Environment resolution={128}>
            <Lightformer
              form="rect"
              intensity={lightingMode === "day" ? 2.4 : 1.6}
              color={lighting.sunColor}
              position={[20, 30, 20]}
              scale={[30, 15, 1]}
              target={[0, 15, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.1}
              color={lighting.fillColor}
              position={[-25, 20, -20]}
              scale={[25, 20, 1]}
              target={[0, 15, 0]}
            />
          </Environment>

          <SiteArchitecture lighting={lighting} />

          <Tower
            floors={NORTH_TOWER_FLOORS}
            position={[-9.5, 0, -4.5]}
            rotationY={0.08}
            width={14.5}
            depth={12.5}
            hoveredFloor={hoveredFloor}
            selectedFloor={selectedFloor}
            lighting={lighting}
            onHover={setHoveredFloor}
            onSelect={handleSelectFloor}
          />

          <Tower
            floors={SOUTH_TOWER_FLOORS}
            position={[10, 0, 4.5]}
            rotationY={-0.06}
            width={13.5}
            depth={11.5}
            hoveredFloor={hoveredFloor}
            selectedFloor={selectedFloor}
            lighting={lighting}
            onHover={setHoveredFloor}
            onSelect={handleSelectFloor}
          />

          <ContactShadows
            position={[0, 0.72, 0]}
            opacity={lightingMode === "day" ? 0.35 : 0.45}
            scale={85}
            blur={2.2}
            far={40}
          />
        </Suspense>

        <OrbitControls
          ref={controlsRef}
          makeDefault
          target={[0, 20, 0]}
          enableDamping
          dampingFactor={0.06}
          minDistance={28}
          maxDistance={115}
          minPolarAngle={0.2}
          maxPolarAngle={Math.PI / 2 - 0.04}
        />

        <CameraRig goal={cameraGoal} controlsRef={controlsRef} />
      </Canvas>

      {/* Branded Preloader */}
      <Loader
        containerStyles={{
          backgroundColor: CHARCOAL,
          zIndex: 60,
        }}
        innerStyles={{
          width: "260px",
          backgroundColor: "rgba(229, 222, 201, 0.14)",
        }}
        barStyles={{
          backgroundColor: CHAMPAGNE,
          height: "3px",
        }}
        dataStyles={{
          color: TRAVERTINE,
          fontSize: "11px",
          letterSpacing: "0.22em",
          textTransform: "uppercase",
        }}
        dataInterpolation={(p) => `AURELIA RESIDENCES · ${p.toFixed(0)}%`}
      />

      {/* Top Navigation Overlay */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-10 md:py-5">
        <div className="pointer-events-auto flex flex-col">
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-2 w-2 rotate-45"
              style={{ backgroundColor: CHAMPAGNE }}
            />
            <span className="text-[10px] font-medium tracking-[0.26em] uppercase opacity-75">
              Vanguard Estates
            </span>
          </div>
          <h1 className="mt-0.5 text-lg font-semibold tracking-[0.18em] uppercase md:text-2xl">
            AURELIA RESIDENCES
          </h1>
          <p
            className="hidden text-xs tracking-[0.14em] italic opacity-85 sm:block"
            style={{ color: CHAMPAGNE }}
          >
            Sculpted light above the skyline
          </p>
        </div>

        <nav className="pointer-events-auto flex items-center gap-3 md:gap-6">
          {/* Day / Sunset / Night Toggle */}
          <div
            className="flex items-center gap-1 rounded-full border p-1 backdrop-blur-md"
            style={{
              backgroundColor: "rgba(20, 22, 25, 0.78)",
              borderColor: "rgba(229, 222, 201, 0.18)",
            }}
            role="group"
            aria-label="Scene lighting mode"
          >
            {(
              [
                { mode: "day", Icon: Sun, label: "Day" },
                { mode: "sunset", Icon: Sunset, label: "Sunset" },
                { mode: "night", Icon: Moon, label: "Night" },
              ] as const
            ).map(({ mode, Icon, label }) => {
              const active = lightingMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setLightingMode(mode)}
                  title={`${label} lighting`}
                  className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium tracking-[0.12em] uppercase transition-colors"
                  style={{
                    backgroundColor: active ? CHAMPAGNE : "transparent",
                    color: active ? CHARCOAL : TRAVERTINE,
                  }}
                >
                  <Icon className="h-3 w-3" />
                  <span className="hidden lg:inline">{label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsAboutOpen(true)}
            className="text-xs font-medium tracking-[0.18em] uppercase opacity-80 transition-opacity hover:opacity-100"
          >
            About
          </button>

          <button
            type="button"
            onClick={() => onBookViewing?.()}
            className="hidden text-xs font-medium tracking-[0.18em] uppercase opacity-80 transition-opacity hover:opacity-100 sm:inline-block"
          >
            Contact
          </button>

          <button
            type="button"
            onClick={() => onBookViewing?.()}
            className="flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-semibold tracking-[0.14em] uppercase transition-transform hover:scale-[1.02] active:scale-[0.98] md:px-5 md:py-2.5 md:text-xs"
            style={{
              backgroundColor: CHAMPAGNE,
              color: CHARCOAL,
            }}
          >
            <Calendar className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Book a viewing</span>
            <span className="sm:hidden">Book</span>
          </button>
        </nav>
      </header>

      {/* Mobile Floor Picker Toggle Button */}
      <button
        type="button"
        onClick={() => setIsMobilePickerOpen((prev) => !prev)}
        className="fixed left-4 top-24 z-30 flex items-center gap-2 rounded-full border px-3.5 py-2 text-[11px] font-semibold tracking-[0.16em] uppercase backdrop-blur-md md:hidden"
        style={{
          backgroundColor: "rgba(20, 22, 25, 0.85)",
          borderColor: "rgba(197, 160, 89, 0.45)",
        }}
      >
        {isMobilePickerOpen ? (
          <X className="h-3.5 w-3.5" style={{ color: CHAMPAGNE }} />
        ) : (
          <Layers className="h-3.5 w-3.5" style={{ color: CHAMPAGNE }} />
        )}
        Floors
      </button>

      {/* Left Interactive Floor Picker */}
      <aside
        className={`fixed left-4 top-36 z-20 flex max-h-[calc(100vh-12rem)] w-64 flex-col rounded-2xl border backdrop-blur-md transition-transform md:left-10 md:top-28 md:max-h-[calc(100vh-9rem)] md:translate-x-0 ${
          isMobilePickerOpen
            ? "translate-x-0"
            : "-translate-x-[120%] md:translate-x-0"
        }`}
        style={{
          backgroundColor: "rgba(20, 22, 25, 0.84)",
          borderColor: "rgba(229, 222, 201, 0.16)",
        }}
      >
        <div
          className="border-b p-4"
          style={{ borderColor: "rgba(229, 222, 201, 0.12)" }}
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] uppercase opacity-75">
              <Layers className="h-3.5 w-3.5" style={{ color: CHAMPAGNE }} />
              Floor Picker
            </span>
            <span className="text-[10px] tracking-wider uppercase opacity-55">
              {towerFloors.length} Levels
            </span>
          </div>

          <div
            className="mt-3 grid grid-cols-2 gap-1 rounded-lg p-1"
            style={{ backgroundColor: "rgba(229, 222, 201, 0.06)" }}
          >
            {(["North", "South"] as TowerName[]).map((tower) => {
              const isActive = selectedTower === tower;
              return (
                <button
                  key={tower}
                  type="button"
                  onClick={() => setSelectedTower(tower)}
                  className="rounded-md py-1.5 text-[11px] font-medium tracking-[0.14em] uppercase transition-colors"
                  style={{
                    backgroundColor: isActive ? CHAMPAGNE : "transparent",
                    color: isActive ? CHARCOAL : TRAVERTINE,
                  }}
                >
                  {tower}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto p-2">
          {towerFloors.map((floor) => {
            const isSelected =
              selectedFloor?.tower === floor.tower &&
              selectedFloor?.level === floor.level;
            const isHovered =
              hoveredFloor?.tower === floor.tower &&
              hoveredFloor?.level === floor.level;
            const availCount = floor.units.filter(
              (u) => u.status === "Available"
            ).length;

            return (
              <button
                key={`${floor.tower}-${floor.level}`}
                type="button"
                onMouseEnter={() => setHoveredFloor(floor)}
                onMouseLeave={() => setHoveredFloor(null)}
                onClick={() => handleSelectFloor(floor)}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-all"
                style={{
                  backgroundColor: isSelected
                    ? "rgba(197, 160, 89, 0.18)"
                    : isHovered
                      ? "rgba(229, 222, 201, 0.08)"
                      : "transparent",
                  border: isSelected
                    ? `1px solid ${CHAMPAGNE}`
                    : "1px solid transparent",
                }}
              >
                <div>
                  <div className="text-xs font-semibold tracking-wide">
                    {floor.label}
                  </div>
                  <div className="text-[10px] opacity-60">
                    {floor.units.length} Residences
                  </div>
                </div>
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                  style={{
                    backgroundColor:
                      availCount > 0
                        ? "rgba(197, 160, 89, 0.18)"
                        : "rgba(229, 222, 201, 0.08)",
                    color:
                      availCount > 0 ? CHAMPAGNE : "rgba(229, 222, 201, 0.5)",
                  }}
                >
                  {availCount} Avail
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Bottom Camera Quick-Switchers */}
      <div
        className="fixed bottom-6 left-4 z-20 flex items-center gap-1.5 rounded-full border p-1 backdrop-blur-md md:left-1/2 md:-translate-x-1/2"
        style={{
          backgroundColor: "rgba(20, 22, 25, 0.76)",
          borderColor: "rgba(229, 222, 201, 0.16)",
        }}
      >
        <button
          type="button"
          onClick={resetToHero}
          className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-medium tracking-[0.14em] uppercase transition-colors hover:bg-white/10"
        >
          <RotateCcw className="h-3 w-3" style={{ color: CHAMPAGNE }} />
          Hero View
        </button>
        <button
          type="button"
          onClick={switchToAerial}
          className="rounded-full px-3 py-1.5 text-[10px] font-medium tracking-[0.14em] uppercase transition-colors hover:bg-white/10"
        >
          Aerial
        </button>
      </div>

      {/* Floating Floor Summary Card */}
      {activeFloor && (
        <div
          className="fixed bottom-16 right-4 z-20 w-72 rounded-2xl border p-4 shadow-2xl backdrop-blur-md sm:w-80 sm:p-5 md:bottom-8 md:right-10"
          style={{
            backgroundColor: "rgba(20, 22, 25, 0.88)",
            borderColor: "rgba(197, 160, 89, 0.45)",
          }}
        >
          <div className="flex items-start justify-between">
            <div>
              <span
                className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.22em] uppercase"
                style={{ color: CHAMPAGNE }}
              >
                <Building2 className="h-3 w-3" />
                {activeFloor.tower} Tower
              </span>
              <h2 className="mt-1 text-xl font-semibold tracking-wide sm:text-2xl">
                {activeFloor.label}
              </h2>
            </div>
            <span
              className="rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase"
              style={{
                backgroundColor: "rgba(197, 160, 89, 0.16)",
                color: CHAMPAGNE,
              }}
            >
              {availableUnitsCount} Available
            </span>
          </div>

          <div
            className="my-3 h-px w-full sm:my-4"
            style={{ backgroundColor: "rgba(229, 222, 201, 0.12)" }}
          />

          <div className="flex items-center justify-between text-xs opacity-80">
            <span className="flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5" style={{ color: CHAMPAGNE }} />
              Elevation {activeFloor.elevationY.toFixed(1)}m
            </span>
            <span>{activeFloor.units.length} Total Units</span>
          </div>

          <button
            type="button"
            onClick={() => onViewFloorPlan?.(activeFloor)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold tracking-[0.16em] uppercase transition-transform hover:scale-[1.01] active:scale-[0.99]"
            style={{
              backgroundColor: CHAMPAGNE,
              color: CHARCOAL,
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            View floor plan
          </button>
        </div>
      )}

      {/* About Modal */}
      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
        onBookViewing={onBookViewing}
      />
    </div>
  );
}
