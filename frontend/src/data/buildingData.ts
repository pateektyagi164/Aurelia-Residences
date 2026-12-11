export type TowerName = "North" | "South";

export type UnitStatus = "Available" | "Reserved" | "Sold";

export interface RoomSpec {
  name: string;
  dimensions: string;
  /** Normalized SVG coordinates (0-100 viewBox) */
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ApartmentUnit {
  id: string;
  code: string;
  type: string;
  areaSqFt: number;
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  price: number;
  status: UnitStatus;
  rooms: RoomSpec[];
}

export interface FloorData {
  level: number;
  label: string;
  tower: TowerName;
  elevationY: number;
  units: ApartmentUnit[];
}

const TWO_BED_LAYOUT: RoomSpec[] = [
  { name: "Great Room & Dining", dimensions: "24'0\" × 16'6\"", x: 6, y: 8, w: 54, h: 42 },
  { name: "Chef's Kitchen", dimensions: "14'0\" × 11'0\"", x: 60, y: 8, w: 34, h: 24 },
  { name: "Sky Terrace", dimensions: "24'0\" × 8'0\"", x: 6, y: 50, w: 54, h: 16 },
  { name: "Primary Suite", dimensions: "16'6\" × 14'0\"", x: 6, y: 68, w: 42, h: 26 },
  { name: "Primary Bath", dimensions: "11'0\" × 9'0\"", x: 48, y: 68, w: 20, h: 26 },
  { name: "Guest Suite", dimensions: "13'6\" × 12'0\"", x: 68, y: 34, w: 26, h: 32 },
  { name: "Powder & Gallery", dimensions: "10'0\" × 8'0\"", x: 68, y: 68, w: 26, h: 26 },
];

const THREE_BED_LAYOUT: RoomSpec[] = [
  { name: "Corner Salon & Dining", dimensions: "28'0\" × 18'0\"", x: 6, y: 6, w: 56, h: 38 },
  { name: "Atelier Kitchen", dimensions: "16'0\" × 12'0\"", x: 62, y: 6, w: 32, h: 24 },
  { name: "Wraparound Loggia", dimensions: "28'0\" × 7'6\"", x: 6, y: 44, w: 56, h: 14 },
  { name: "Primary Bedroom", dimensions: "18'0\" × 15'0\"", x: 6, y: 60, w: 36, h: 34 },
  { name: "Primary Spa Bath", dimensions: "12'0\" × 10'0\"", x: 42, y: 60, w: 20, h: 34 },
  { name: "Bedroom II", dimensions: "14'0\" × 12'6\"", x: 64, y: 32, w: 30, h: 30 },
  { name: "Bedroom III / Study", dimensions: "13'6\" × 12'0\"", x: 64, y: 64, w: 30, h: 30 },
];

const PENTHOUSE_LAYOUT: RoomSpec[] = [
  { name: "Grand Sky Salon", dimensions: "34'0\" × 20'0\"", x: 6, y: 6, w: 58, h: 36 },
  { name: "Show Kitchen & Wine", dimensions: "18'0\" × 14'0\"", x: 64, y: 6, w: 30, h: 26 },
  { name: "Panoramic Terrace", dimensions: "34'0\" × 9'0\"", x: 6, y: 42, w: 58, h: 14 },
  { name: "Owner's Wing", dimensions: "20'0\" × 16'0\"", x: 6, y: 58, w: 36, h: 36 },
  { name: "Travertine Bath & Dressing", dimensions: "14'0\" × 12'0\"", x: 42, y: 58, w: 22, h: 36 },
  { name: "Suite II", dimensions: "15'0\" × 13'0\"", x: 66, y: 34, w: 28, h: 28 },
  { name: "Suite III & Library", dimensions: "15'0\" × 13'0\"", x: 66, y: 64, w: 28, h: 30 },
];

function getStatus(tower: TowerName, level: number, unitIndex: number): UnitStatus {
  const seed = (tower === "North" ? 7 : 13) + level * 3 + unitIndex * 5;
  if (seed % 7 === 0) return "Sold";
  if (seed % 4 === 0) return "Reserved";
  return "Available";
}

function buildFloor(tower: TowerName, level: number): FloorData {
  const prefix = tower === "North" ? "N" : "S";
  const levelStr = level.toString().padStart(2, "0");
  const isPenthouseLevel =
    (tower === "North" && level >= 14) || (tower === "South" && level === 11);
  const elevationY = Number(((level - 1) * 3.6).toFixed(2));

  if (isPenthouseLevel) {
    return {
      level,
      label: `Level ${level}`,
      tower,
      elevationY,
      units: [
        {
          id: `${prefix}-${levelStr}01`,
          code: `${prefix}-${levelStr}01`,
          type: "4 Bed Penthouse",
          areaSqFt: 4280 + (level - 11) * 120,
          bedrooms: 4,
          bathrooms: 4.5,
          balconies: 2,
          price: 6850000 + level * 210000,
          status: getStatus(tower, level, 1),
          rooms: PENTHOUSE_LAYOUT,
        },
        {
          id: `${prefix}-${levelStr}02`,
          code: `${prefix}-${levelStr}02`,
          type: "3 Bed Corner Residence",
          areaSqFt: 2940 + (level - 11) * 40,
          bedrooms: 3,
          bathrooms: 3.5,
          balconies: 2,
          price: 4450000 + level * 145000,
          status: getStatus(tower, level, 2),
          rooms: THREE_BED_LAYOUT,
        },
      ],
    };
  }

  return {
    level,
    label: `Level ${level}`,
    tower,
    elevationY,
    units: [
      {
        id: `${prefix}-${levelStr}01`,
        code: `${prefix}-${levelStr}01`,
        type: "3 Bed Corner Residence",
        areaSqFt: 2780 + level * 15,
        bedrooms: 3,
        bathrooms: 3.5,
        balconies: 2,
        price: 3650000 + level * 115000,
        status: getStatus(tower, level, 1),
        rooms: THREE_BED_LAYOUT,
      },
      {
        id: `${prefix}-${levelStr}02`,
        code: `${prefix}-${levelStr}02`,
        type: "2 Bed Sky Terrace",
        areaSqFt: 1960 + level * 10,
        bedrooms: 2,
        bathrooms: 2.5,
        balconies: 1,
        price: 2450000 + level * 85000,
        status: getStatus(tower, level, 2),
        rooms: TWO_BED_LAYOUT,
      },
      {
        id: `${prefix}-${levelStr}03`,
        code: `${prefix}-${levelStr}03`,
        type: "2 Bed Sky Terrace",
        areaSqFt: 2040 + level * 10,
        bedrooms: 2,
        bathrooms: 2.5,
        balconies: 1,
        price: 2580000 + level * 90000,
        status: getStatus(tower, level, 3),
        rooms: TWO_BED_LAYOUT,
      },
    ],
  };
}

export const NORTH_TOWER_FLOORS: FloorData[] = Array.from(
  { length: 13 },
  (_, i) => buildFloor("North", i + 3)
);

export const SOUTH_TOWER_FLOORS: FloorData[] = Array.from(
  { length: 9 },
  (_, i) => buildFloor("South", i + 3)
);

export const ALL_FLOORS: FloorData[] = [
  ...NORTH_TOWER_FLOORS,
  ...SOUTH_TOWER_FLOORS,
];
