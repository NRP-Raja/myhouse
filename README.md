# THE HIMALAYAN MODERN

> A luxury 3D architectural showcase for a **3-Storey (G+2) Contemporary Nepali Residence** in the Kathmandu Valley.

Crafted at the intersection of heritage Newari materiality and serene modern minimalism, **The Himalayan Modern** pairs traditional **Dachi Apa** red brick, hand-laid natural gray stone plinths, and warm **teak wood louvers** with expansive frameless glass balconies, a sunlit **Varyang** staircase atrium, and a panoramic rooftop **Chhat** pavilion.

---

## Highlights

- **Interactive Three.js 3D Architectural Viewer**
  - Direct Three.js + `OrbitControls` scene with smooth damping and full WebGL lifecycle cleanup
  - Realistic G+2 massing featuring Dachi Apa brick, stacked stone plinth & compound wall, warm off-white stucco, vertical teak louvers, pergola rafters, glass atrium, cantilevered glass balconies, sloped terracotta pavilion roof, basalt driveway with minimal SUV silhouette, stepping stones, Dhunge-Dhara fountain basin, and glowing interior room volumes
  - **Lighting Modes:** Golden Hour (default), Daylight, Evening (warm 3000K interior & soffit illumination)
  - **Floor Filters:** All Floors, Ground (*Tala 1*), First (*Tala 2*), Rooftop (*Chhat*)
  - **Camera Presets:** Hero, Portico, Living View, Rooftop Chhat, Aerial
- **Approved PBR Render Gallery**
  - Showcases all 5 high-resolution architectural renders (`public/renders/01_exterior.jpg` – `05_rooftop.jpg`) with category filters, editorial commentary, and a fullscreen lightbox viewer
- **Architectural Specifications**
  - Interactive floor-by-floor breakdown across all three levels (*Tala 1*, *Tala 2*, *Tala 3 Chhat*)
  - Curated material palette swatches: Dachi Apa Brick, Teak Timber, Natural Stone, and Tempered Glass
- **Private Tour & Inquiry Experience**
  - Sticky glassmorphism navigation bar with smooth section scrolling
  - Client-side private viewing request form with confirmation state

---

## Project Structure

```text
myhouse/
├── index.html                        # Cormorant Garamond + Inter fonts & metadata
├── package.json                      # Vite, React 19, TypeScript, Tailwind, Three.js, Framer Motion
├── tailwind.config.js                # Obsidian, gold, ivory & terracotta design tokens
├── postcss.config.js
├── tsconfig.json
├── vite.config.ts
├── public/
│   └── renders/
│       ├── 01_exterior.jpg           # Exterior hero elevation
│       ├── 02_livingroom.jpg         # Double-height living room
│       ├── 03_kitchen.jpg            # Contemporary kitchen & dining
│       ├── 04_bedroom.jpg            # Primary suite
│       └── 05_rooftop.jpg            # Rooftop Chhat pavilion
└── src/
    ├── main.tsx                      # Application entry point
    ├── index.css                     # Luxury design tokens & glass utilities
    ├── App.tsx                       # Root composition (Navbar, Hero, 3D Viewer, LuxurySections)
    └── components/
        ├── Navbar.tsx                # Sticky luxury glass navigation
        ├── Residence3DViewer.tsx     # Interactive Three.js G+2 architectural viewer
        └── LuxurySections.tsx        # Hero, SpacesGallery, ArchitectureSpecs, InquiryFooter
```

---

## Tech Stack

- **Framework:** React 19 + TypeScript + Vite 6
- **3D Engine:** Three.js (`OrbitControls`)
- **Styling:** Tailwind CSS 3 (`#0b0a09` Obsidian, `#D4AF37` Warm Gold, `#F6F2E9` Ivory, `#8B2F1D` Terracotta)
- **Typography:** Cormorant Garamond (editorial serif) & Inter (modern sans)
- **Motion & Icons:** Framer Motion & Lucide React

---

## Getting Started

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## Design Tokens

| Token | Hex / Value | Usage |
| --- | --- | --- |
| Obsidian | `#0b0a09` | Primary canvas background |
| Warm Dark Glass | `rgba(16, 15, 14, 0.72)` | Frosted overlays & navigation |
| Champagne Gold | `#D4AF37` | Accents, hairline dividers, CTAs |
| Ivory | `#F6F2E9` | Primary editorial typography |
| Terracotta | `#8B2F1D` | Heritage brick accent |

---

## Deployment

Run `npm run build` to generate the static bundle in `dist/`. The site deploys cleanly as a static site on **Vercel**, **Netlify**, or **GitHub Pages**.
