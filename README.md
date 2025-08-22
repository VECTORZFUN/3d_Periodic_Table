# Neon 3D Periodic Table (Sci‑Fi Edition)

A plug‑and‑play React + Three.js app that renders a neon 3D interactive periodic table. Click any element (all 118 included) to trigger a cinematic zoom + rotation, with a hacker/terminal‑style details panel.

## Features
- Neon color coding by series (alkali, alkaline earth, transition, post‑transition, metalloid, nonmetal, halogen, noble gas, lanthanide, actinide)
- Smooth GSAP transitions (camera dolly, background cube spin)
- Rotating sci‑fi wireframe cube backdrop
- Search by symbol / name / atomic number
- 118 elements preloaded (symbol, name, atomic number, category/series)
- Data is easy to extend (electron configuration, states, boiling/melting points, etc.)

## Run Locally
```bash
npm install
npm run dev
# open http://localhost:5173
```

## Build
```bash
npm run build
npm run preview
```

## Data
- Edit `src/data/elements.js` to add more properties per element. The UI accepts extra fields and can be extended further.
- Category colors defined in `src/three/colors.js`.

## Notes
- This project avoids external requests to stay "plug and play".
- If you want a stricter 2D layout that mirrors the canonical table, add `period` and `group` to each element and position tiles by those coordinates. The current layout is an 18‑column sci‑fi grid by atomic number to keep clarity + performance.
