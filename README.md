# LUMIÈRE OPTICS 3D — Luxury Eyewear & Sunglasses Studio (v2.0)

## Highlights
- **Real-Time WebGL 3D Moving Glasses (Three.js):** Procedural 3D sculpted frames with metallic titanium/acetate materials, physical reflective lenses, double bridge, nose pads, hinges, and curved temples that react live to **cursor movement, click-drag 360° orbit, and scrollbar choreography**.
- **300+ Products Catalog (`db.json`):** 200 Optical Frames (`Eyeglasses`, `Computer Glasses`, `Reading & Executive`) + 100 Sunglasses (`Sunglasses`, `Polarized Driving`) with photorealistic studio product photography and fast pagination.
- **Customer & Admin Accounts:** Nested user JSON storing `orders`, `eyeCheckupSlots`, and `savedPrescriptions`.

## Setup & Run
1. `npm install`
2. Terminal 1: `npm run server` (runs `json-server --watch db.json --port 5000`)
3. Terminal 2: `npm run dev` (opens React Vite app at `http://localhost:5173`)

## Demo Credentials
- **Admin:** `admin@lumiereoptics.com` / `admin123`
- **Customer:** `harshith@example.com` / `user123`
