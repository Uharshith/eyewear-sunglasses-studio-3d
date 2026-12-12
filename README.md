# FOCAL OPTICS STUDIO — Luxury Eyewear & Sunglasses Studio

A modern full-stack-style React & Three.js eyewear e-commerce and optometry consultation platform featuring interactive 3D frame inspection, Light/Dark studio themes, AI face-shape matching, custom prescription lens configuration, and an Admin Command Center.

🌐 **Live Demo:** [https://eyewear-sunglasses-studio-3d.vercel.app/](https://eyewear-sunglasses-studio-3d.vercel.app/)

---

## ✨ Highlights

- **Real-Time WebGL 3D Moving Glasses (Three.js):** Procedural 3D sculpted frames across five signature models (*Aurelia*, *Nocturne*, *Kinetix*, *Velvet*, and *Aether*) with metallic titanium/acetate materials, physical reflective lenses, double bridge, nose pads, hinges, and curved temples reacting live to **cursor movement, click-drag 360° orbit, and scroll choreography**.
- **Adaptive Light & Dark Studio Themes:** Instant Light/Dark mode toggle persisted in `localStorage`, pairing a warm ivory-champagne gallery theme with a luxury obsidian-gold dark mode.
- **300+ Products Catalog (`src/data/db.json`):** 200 Optical Frames (`Eyeglasses`, `Computer Glasses`, `Reading & Executive`) and 100 Sunglasses (`Sunglasses`, `Polarized Driving`) with instant filtering by category, frame shape, price range, and search.
- **Zero-Backend Offline Persistence (`localStorage`):** Automatically seeds initial catalog, customer accounts, orders, and eye checkup slots from `src/data/db.json` into browser `localStorage`—deployable directly on static hosts (Vercel, Netlify, GitHub Pages) without running a separate API server.
- **Admin Command Center with Single & Bulk Local Image Upload:**
  - Upload single or multiple product images directly from your local computer with automatic HTML5 `<canvas>` compression.
  - Manage inventory stock (`+5 Stock` quick restock or delete), update customer optical lab order statuses, and manage Hyderabad branch eye-checkup bookings (*Jubilee Hills*, *Hitech City*, *Banjara Hills*).
- **AI Face-Shape Recommender & Custom Rx Builder:** Interactive face geometry modal (*Oval*, *Round*, *Square*, *Heart*, *Diamond*) and step-by-step prescription lens builder (`SPH`, `CYL`, `AXIS`, `PD`, plus Blue-Cut / Photochromic coatings).

---

## 🛠️ Tech Stack

- **Frontend:** React 18, React Router v6, Vite
- **3D Rendering:** Three.js (WebGL)
- **Styling:** Tailwind CSS (`darkMode: 'class'`), Lucide React Icons
- **State & Storage:** React Context API (`AuthContext`, `CartContext`, `ThemeContext`) + Browser `localStorage` seeded from `db.json`
- **Deployment:** Vercel

---

## 📁 Project Structure

```text
eyewear-sunglasses-studio-3d/
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable UI, 3D Canvas viewer, Rx Builder, Modals
│   ├── context/            # AuthContext, CartContext, ThemeContext
│   ├── data/
│   │   └── db.json         # Seed database (300+ eyewear products, users, bookings)
│   ├── pages/              # Home, Catalog, ProductDetail, AdminDashboard, Checkout
│   ├── App.jsx             # Root routing and theme wrapper
│   └── main.jsx            # Entry point
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.js
