"use client";

import { useState } from "react";
import Scene3D from "@/components/Scene3D";
import FloorView from "@/components/FloorView";
import ApartmentPlan from "@/components/ApartmentPlan";
import Panorama360 from "@/components/Panorama360";
import BookingModal from "@/components/BookingModal";
import { ApartmentUnit, FloorData } from "@/data/buildingData";

type ViewStage = "tower" | "floor" | "apartment";

export default function Home() {
  const [stage, setStage] = useState<ViewStage>("tower");
  const [activeFloor, setActiveFloor] = useState<FloorData | null>(null);
  const [activeUnit, setActiveUnit] = useState<ApartmentUnit | null>(null);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  const handleViewFloorPlan = (floor: FloorData) => {
    setActiveFloor(floor);
    setStage("floor");
  };

  const handleSelectUnit = (unit: ApartmentUnit) => {
    setActiveUnit(unit);
    setStage("apartment");
  };

  return (
    <main className="min-h-screen w-screen overflow-x-hidden bg-[#141619]">
      {stage === "tower" && (
        <Scene3D
          onViewFloorPlan={handleViewFloorPlan}
          onBookViewing={() => {
            setActiveUnit(null);
            setIsBookingOpen(true);
          }}
        />
      )}

      {stage === "floor" && activeFloor && (
        <FloorView
          floor={activeFloor}
          onSelectUnit={handleSelectUnit}
          onBackToTower={() => setStage("tower")}
        />
      )}

      {stage === "apartment" && activeFloor && activeUnit && (
        <ApartmentPlan
          floor={activeFloor}
          unit={activeUnit}
          onBackToFloor={() => setStage("floor")}
          onBackToTower={() => setStage("tower")}
          onOpenTour={() => setIsTourOpen(true)}
          onBookViewing={() => setIsBookingOpen(true)}
        />
      )}

      {isTourOpen && activeUnit && (
        <Panorama360 unit={activeUnit} onExit={() => setIsTourOpen(false)} />
      )}

      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        unit={stage === "apartment" ? activeUnit : null}
        floor={stage === "apartment" ? activeFloor : null}
      />
    </main>
  );
}
