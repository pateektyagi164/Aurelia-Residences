# AURELIA RESIDENCES — Vanguard Estates

*Sculpted light above the skyline.*

An interactive 3D pre-launch residential real-estate web application built with **Next.js**, **Three.js / React Three Fiber**, **Tailwind CSS**, and a **Bun + Elysia** SMTP booking backend.

---

## Features

1. **3D Hero & Site Model (`frontend/src/components/Scene3D.tsx`)**
   - Full-screen interactive 3D architectural site featuring two staggered towers (**North Tower**, Levels 3–15; **South Tower**, Levels 3–11), a travertine podium deck, reflection pool, and landscaped greenery blocks.
   - Smooth `OrbitControls` clamped above ground level, plus `THREE.Vector3.lerp` camera transitions when selecting floors or switching between **Hero View** and **Aerial** angles.
   - **Day / Sunset / Night** lighting switcher dynamically updating sky/fog, directional sun angle, ambient light, and warm interior window glow.
   - Branded `<Loader />` preloader with `Suspense` and responsive mobile floor-picker drawer.

2. **Interactive Floor Picker & Floor View (`frontend/src/components/FloorView.tsx`)**
   - Hover or click any floor directly on the 3D towers or in the scrollable side list to highlight it in champagne gold (`#C5A059`).
   - Clicking **View floor plan** opens an interactive 3D-extruded architectural floorplate of that level with unit footprints, specs, and availability badges.

3. **Apartment Blueprint (`frontend/src/components/ApartmentPlan.tsx`)**
   - Detailed SVG architectural blueprint with labeled rooms, room dimensions, synchronized room schedule, pricing, and key residence metrics.

4. **360° Interactive Room Tour (`frontend/src/components/Panorama360.tsx`)**
   - Inverted `THREE.BackSide` equirectangular sphere allowing click-and-drag / touch-swipe 360° look-around across **Living + Kitchen**, **Primary Bedroom**, and **Sky Balcony**.

5. **Private Viewing Booking & Real SMTP Email (`backend/src/index.ts`, `frontend/src/components/BookingModal.tsx`)**
   - Elysia API on port `3001` (`POST /api/book-viewing`) validated with `t.Object`.
   - Sends an HTML inquiry email to the sales team and an automatic branded HTML confirmation email to the visitor via `nodemailer`.

---

## 3D Models & Images Attribution

- **3D Architectural Geometry**: All building towers, podiums, reflection pool, greenery blocks, and extruded floorplate volumes are built procedurally using **Three.js** and **React Three Fiber** primitives—no external third-party 3D model downloads are required.
- **360° Equirectangular Panoramas (`frontend/public/panoramas/`)**: `living-kitchen.png`, `primary-bedroom.png`, and `sky-balcony.png` (2048×1024, 2:1 equirectangular projection) were procedurally generated specifically for this project using ray-casted 3D architectural room projection, with a procedural `CanvasTexture` fallback in `Panorama360.tsx`.

---

## Setup & Running Locally

### 1. Backend (Bun + Elysia + Nodemailer)

```bash
cd backend
bun install
cp .env.example .env
```

Edit `backend/.env` with your SMTP credentials (for example, a **Gmail App Password** or **Resend SMTP** key). Never commit `.env` to version control.

Start the API server (runs on `http://localhost:3001`):

```bash
bun run dev
```

### 2. Frontend (Next.js + React Three Fiber)

```bash
cd frontend
bun install
bun run dev
```

Open `http://localhost:3000` in your browser.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | HTTP port for Elysia server | `3001` |
| `SMTP_HOST` | SMTP server hostname | `smtp.gmail.com` or `smtp.resend.com` |
| `SMTP_PORT` | SMTP port (`587` STARTTLS or `465` SSL) | `587` |
| `SMTP_USER` | SMTP username / Gmail address | `your-email@gmail.com` |
| `SMTP_PASS` | Gmail App Password or Resend API key | `xxxx xxxx xxxx xxxx` |
| `SALES_EMAIL` | Destination email for sales inquiries | `sales@vanguardestates.com` |
| `SMTP_FROM` | Optional custom From header | `"Aurelia Residences <concierge@vanguardestates.com>"` |

### Frontend (`frontend/.env.local`)

| Variable | Description | Example |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the deployed Elysia API | `http://localhost:3001` |

---

## Deployment

1. **Backend (`backend/`)**: Deploy to any Bun-compatible host (e.g., Railway, Render, or Fly.io) with start command `bun run src/index.ts`, setting `PORT`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SALES_EMAIL` in the host's environment settings.
2. **Frontend (`frontend/`)**: Deploy to Vercel (root directory `frontend`), setting `NEXT_PUBLIC_API_URL` to your deployed backend URL.

