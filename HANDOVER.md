# SAARTHI — Handover Document

**For:** Codex (or any incoming AI engineer)
**From:** Claude Haiku 4.5 + Pratyax founder
**Date:** May 2026
**Branch:** `main` @ commit `bfd0ee3`
**Repo:** https://github.com/deliveringinnovation/Saarthi-demo-May
**Status:** V7 demo-ready, hardcoded scenario, no backend

---

## 1. WHAT SAARTHI IS

**Saarthi** = Maritime Search-And-Rescue (SAR) decision support system for naval commanders.

**Problem solved:** First dispatch decision in maritime SAR takes 3–5 min of manual planning (distance/drift/ETA math, asset ranking). Lives lost in that window.

**Solution:** Single-screen tactical display showing incidents, drift forecast, fleet status, ranked allocation recommendation with transparent reasoning. Reduces commander cognitive load → 30-second decision.

**Key positioning:** Aid, not replace. Commander still owns decision; Saarthi does math + ranking.

**Target customer:** Indian Navy RCC (Regional Coordination Centers), Coast Guard, eventually NATO/UN bodies, commercial shipping.

**Branding:** Pratyax (parent company). SAARTHI is product. Tactical aesthetic — amber day theme, deep red NVG-safe night theme.

---

## 2. CURRENT VERSION (V7)

**Live at:** `http://localhost:5180` after `npm install && npm run dev`

**Tech stack:**
- React 18.3 + Vite 5
- MapLibre GL 4.0 (OSM raster tiles, darkened tactical style)
- Pure JS allocation engine (no backend)
- All scenario data hardcoded in `src/AppV7.jsx`

**What works:**
- 5 hardcoded incidents off Indian west coast (Arabian Sea, ~13–16°N, 71–74°E)
- 8 hardcoded assets (Navy ships, Coast Guard patrol boats, MPA aircraft, helicopter)
- Click incident → map recenters, drift cloud + allocation update
- Allocation engine ranks assets by POS = POC × POD with 4 weighted factors + 3 hard constraints
- Fleet panel shows hierarchical platforms (parent ships → child helos/RHIBs/UAVs) by domain (AIR/SURFACE/SUB-SURFACE)
- Click any fleet row → sortie card modal with ETA/POD/POS metrics + print
- Day/Night theme toggle (CSS variable swap)
- DISPATCH button writes to in-memory audit log
- PRINT OPORD (full mission order), PRINT LOG (decision log), PRINT SORTIE CARD — all open formatted print views in new tab

**What does NOT work yet:**
- No backend (everything hardcoded)
- No real-time data feeds (wind/current/AIS)
- No persistence (refresh = state lost)
- No authentication/multi-user
- No actual drift physics (Allen-Plourde leeway is simplified Monte Carlo, not OpenDrift)
- POC is a stub formula, not from real Bayesian update
- Distance calc is great-circle approximation (1° ≈ 60 nm)
- No mobile/tablet responsive (desktop only, 1600×900 minimum)

---

## 3. FILE STRUCTURE

```
Saarthi-DEMO/
├── package.json                    # React + Vite + MapLibre
├── vite.config.js                  # port 5180
├── index.html                      # mount point #root
├── src/
│   ├── main.jsx                    # entry, renders <AppV7 />
│   ├── AppV7.jsx                   # ⭐ MAIN COMPONENT — scenario data + layout + print handlers
│   ├── allocation.js               # ⭐ DOCTRINE ENGINE — POS/POC/POD math
│   ├── particles.js                # Monte Carlo drift simulation (200 particles)
│   ├── styles-v7.css               # All V7 styling (tokens, layout, components)
│   ├── components/
│   │   ├── MapV7.jsx               # ⭐ MapLibre map (drift cloud, centroid, assets, routes)
│   │   ├── FleetPanel.jsx          # ⭐ Bottom fleet hierarchy + sortie click handler
│   │   └── (older V5/V6 components — can be deleted)
│   └── (older versions — App.jsx, AppV5.jsx, AppV6.jsx, scenes/, styles*.css — safe to delete)
└── HANDOVER.md                     # this file
```

**Active files (V7 only):**
- `src/main.jsx`
- `src/AppV7.jsx`
- `src/allocation.js`
- `src/particles.js`
- `src/styles-v7.css`
- `src/components/MapV7.jsx`
- `src/components/FleetPanel.jsx`

**Dead files (can ignore or rm -rf):**
- `src/App.jsx`, `src/AppV5.jsx`, `src/AppV6.jsx`
- `src/styles.css`, `src/styles-v5.css`, `src/styles-v6.css`
- `src/scenes/` (older demo storyboard)
- `src/components/AllocationCard.jsx`, `AllocationCardV6.jsx`, `AssetRankingTableV6.jsx`, `AuditTrail.jsx`, `DriftMap.jsx`, `SupportingPlatformsV6.jsx`, `TacticalMapV6.jsx`

---

## 4. ARCHITECTURE

### Data flow
```
INCIDENTS (hardcoded array) ────┐
ASSETS (hardcoded array) ───────┤
ENVIRONMENT (hardcoded const) ──┴──► allocation.js → allocateMission()
                                            │
                                            ▼
                         { primary, alternative, allocations[], confidence }
                                            │
                                            ▼
                          AppV7.jsx renders → 4 zones:
                            - col-incidents (left, click to switch)
                            - col-map (center, MapV7 component)
                            - col-allocation (right, primary card)
                            - bottom-row (FleetPanel + audit log)
```

### Component tree
```
AppV7
├── header (brand, incident strip, theme toggle, confidence badge)
├── main-row
│   ├── col-incidents (5 incident cards)
│   ├── col-map → <MapV7 />
│   │   └── MapLibre map: drift particles, centroid, LKP, assets, routes
│   └── col-allocation (primary recommendation card with metrics + factors)
├── bottom-row
│   ├── <FleetPanel /> (AIR/SURFACE/SUB-SURFACE domains, expandable parents)
│   └── audit-strip (decision log + PRINT LOG button)
├── footer (plan ID, environment summary, PRINT OPORD button)
└── <SortieCard /> (modal, opens on fleet row click)
```

### State (all in AppV7.jsx, useState)
- `theme` — 'day' or 'night'
- `active_incident_id` — string, drives map + allocation
- `sortie_asset` — currently-clicked fleet asset (null = modal closed)
- `audit_log` — array of `{ t, msg, kind }` entries

`allocation` is `useMemo(() => allocateMission(...), [active_incident_id])` — recomputes when incident changes.

---

## 5. ALLOCATION DOCTRINE (allocation.js)

This is the heart of Saarthi. Read this section carefully.

### Hard constraints (eliminate before ranking)
1. **Reachability:** `transit_hours < endurance_hours × 0.8` (80% safety margin)
2. **Rescue capacity:** `rescue_capacity ≥ POB` (asset must fit survivors). `rescue_capacity == 0` means search-only — eliminated.
3. **Operational status:** `status === 'ACTIVE'` (not MAINTENANCE/STANDBY)

Any failure → marked `ELIMINATED` with reason string. Not ranked.

### POD (Probability of Detection)
Weighted sum of 4 factors:

| Factor | Weight | Formula |
|---|---|---|
| Transit Urgency | 35% | `1 - min(transit_hours / survival_window, 1.0)` |
| Capability | 35% | Asset class baseline (destroyer 0.85, frigate 0.80, corvette 0.75, patrol_boat 0.70, MPA 0.75, helo 0.65) |
| Endurance Margin | 20% | `(endurance - transit - 0.5) / endurance`, clamped 0–1 |
| Proximity | 10% | `1 - (distance_nm / 500) × 0.1`, clamped 0.9–1.0 |

**Survival windows** (hours, by POB):
- POB ≤ 5: 4h (life raft / PIW in tropical water)
- POB ≤ 20: 6h (small vessel)
- POB > 20: 8h (large vessel)

### POC (Probability of Containment)
Stub formula (replace in production):
```
base_poc = 0.92
wind_factor = 1 - (wind_speed_kt - 10) / 100
poc = base_poc × max(0.7, wind_factor)
poc = clamp(poc, 0.5, 0.99)
```
In production: derive from drift model + Bayesian update on prior search effort.

### POS (Probability of Success)
`POS = POC × POD`

### Confidence band
- `pos >= 0.70` → HIGH
- `pos >= 0.50` → MEDIUM
- else → LOW

### Output shape
```js
{
  poc: 0.86,
  allocations: [/* all assets, sorted by POS desc, ELIGIBLE or ELIMINATED */],
  primary: { asset, pos, pod, poc, transit_hours, distance_nm, factors, rationale, status },
  alternative: { /* same shape, second eligible */ },
  rationale: "INS Kolkata reaches target in 1.7h with 82% POD...",
  confidence: 'HIGH' | 'MEDIUM' | 'LOW'
}
```

### Known doctrine bugs / gaps
- POC formula is naive — wind only, ignores current, sea state, time elapsed since LKP
- Capability POD baselines are guesses; should come from real sensor performance data
- Survival windows are tropical-water assumptions; cold water (Arabian Sea winter, monsoon) needs different curves
- No fuel-consumption model — endurance is hours, not nm-fuel
- Distance uses flat-earth approximation (1° lat = 60 nm); fine for <500nm, breaks at scale
- No multi-incident allocation (each incident allocates independently; real ops need joint optimization)

---

## 6. PARTICLE DRIFT SIMULATION (particles.js)

Monte Carlo simulation, 200 particles, simplified Allen-Plourde leeway model.

### Inputs
- Incident LKP (lat, lon)
- Vessel type (fishing_trawler, life_raft, person_in_water, sailing_vessel, motor_vessel, cargo_vessel)
- Environment (wind speed/direction, current speed/direction)

### Per-particle calculation
```
For each particle (n=200):
  - LKP uncertainty: random offset ±0.02° (Box-Muller normal distribution)
  - Time elapsed: assumed 1 hour drift
  - Leeway = wind × leeway_coefficient (downwind + crosswind components, vessel-type-specific)
  - Current advection = current_speed × current_direction
  - Final position = LKP + LKP_noise + leeway + current
  - Weight: distance from centroid (closer = higher weight, used for rendering opacity)
```

### Output
```js
{
  particles: [{ lat, lon, weight }] × 200,
  centroid: { lat, lon }  // Mean position = Most Probable Position (MPP)
}
```

### Rendering (MapV7.jsx)
- `drift-halo` layer: large blurred circles, low opacity (cloud effect)
- `drift-dots` layer: smaller circles, weight-proportional opacity
- `centroid-ring-inner`: solid amber dot at MPP
- `centroid-ring-outer`: dashed amber ring around MPP

### Production replacement
Use [OpenDrift](https://github.com/OpenDrift/opendrift) (Python) for real ocean drift physics. Run server-side, return GeoJSON cloud + MPP to frontend.

---

## 7. UI / DESIGN SYSTEM

### Layout (16:9, 1600×900 minimum)
```
┌─────────────────────────────────────────────────────────┐
│ HEADER (48px): brand | incident strip | theme | conf    │
├──────────┬─────────────────────────┬────────────────────┤
│ INCIDENT │      MAP (MapLibre)     │  ALLOCATION CARD   │
│ CARDS    │      drift cloud        │  primary + alt     │
│ (220px)  │      assets, routes     │  (300px)           │
├──────────┴─────────────────────────┴────────────────────┤
│ FLEET PANEL (AIR | SURFACE | SUB-SURFACE)  | DECISION   │
│ expandable hierarchy                       | LOG        │
│ (200px)                                    | (320px)    │
├─────────────────────────────────────────────────────────┤
│ FOOTER (32px): plan ID | env summary | PRINT OPORD      │
└─────────────────────────────────────────────────────────┘
```

CSS Grid in `.saarthi-v7`: `grid-template-rows: 48px 1fr 200px 32px`.

### Theme tokens (styles-v7.css)
```css
.theme-day {
  --bg: #0e1116; --bg-panel: #161a21; --bg-card: #1c2229;
  --accent: #ffb800; --accent-2: #ffd54f;
  --text-1: #f0f2f5; --text-2: #9aa3af; --text-3: #626c78;
  --success: #22c55e; --warn: #f59e0b; --danger: #ef4444;
}
.theme-night {
  --bg: #0a0202; --accent: #ff3b3b; /* + darker reds */
}
```

### Typography
- System: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
- Monospace (metrics): `'SF Mono', Monaco, 'Cascadia Code', monospace`
- Sizes: 9–12px tactical labels, 14–16px body, 24–48px metrics

### Print views
All 3 print functions (`printLog`, `printOpord`, `printCard`) open new window, write inline HTML/CSS, call `window.print()`. No external dependencies. See `AppV7.jsx` for templates.

---

## 8. RUNNING IT

```bash
git clone git@github.com:deliveringinnovation/Saarthi-demo-May.git
cd Saarthi-demo-May
npm install
npm run dev          # → http://localhost:5180
```

Requirements: Node 18+, npm.

To build for production: `npm run build` → `dist/` folder, deploy to any static host (Vercel, Netlify, S3).

---

## 9. ROADMAP / WHAT'S NEXT

### Immediate (next sprint)
1. **Real backend:** FastAPI/Python service exposing `/api/scenario`, `/api/allocate`, `/api/dispatch`. Move scenario data + allocation engine server-side.
2. **OpenDrift integration:** Replace `particles.js` with server-rendered drift particles from OpenDrift.
3. **AIS feed:** Pull live vessel positions from MarineTraffic / VesselFinder API. Replace hardcoded asset positions.
4. **Weather feed:** Pull real wind/current/sea state from ECMWF or MetOcean API. Replace hardcoded ENVIRONMENT.
5. **Authentication:** SSO (likely Microsoft AD for naval users) + role-based views (Nav Officer vs CO).

### Mid-term
6. **Multi-incident allocation:** Joint optimization across all active incidents (currently each incident allocated independently).
7. **Override + commit:** Commander can override primary, system records why, learns from overrides.
8. **After-action review:** Replay past dispatches, score actual vs predicted POS, refine factor weights.
9. **Mobile/tablet:** Responsive layout for ship-bridge tablets (need iPad-class device for sea trials).
10. **Print to actual printer:** Currently opens browser print dialog; need direct integration with naval printers (PDF generation server-side).

### Long-term / vision
11. **Multi-RCC coordination:** Cross-coordination between Mumbai RCC, Kochi RCC, Vizag RCC for incidents in overlap zones.
12. **Helicopter sortie planning:** When parent ship dispatches embarked helo, generate helo-specific sortie plan with fuel/range/sectors.
13. **Search pattern overlay:** Draw IAMSAR sector/parallel/expanding-square patterns on map based on POS contours.
14. **Voice command:** Bridge voice → action (hands-free for officers in rough seas).
15. **Doctrine learning loop:** Aggregate dispatches across fleet, learn empirical POD/POC adjustments per asset class / sea state / vessel type.

### Known issues to fix first
- Theme toggle re-renders map (loses zoom/pan) — should update colors in place via setPaintProperty
- Sortie card click on disabled (MAINTENANCE) asset still opens modal — should be disabled
- Print views don't include map screenshot — would need html2canvas or server-side render
- Decision log persists only in React state — refresh wipes it. Need localStorage or backend.
- No keyboard shortcuts — commanders want hotkeys (1-5 to switch incidents, D to dispatch, P to print)

---

## 10. PRICING / COMMERCIAL CONTEXT

(For sales/strategic conversations — not in product yet)

- **Small RCC** (1–2 ships): $50–100K/year
- **Medium RCC** (5–10 ships): $150–250K/year
- **Large Naval Command** (20+ ships): $400–600K/year

Pilot offer: 6-month trial at $50K with 1 RCC (Mumbai or Kochi).

ROI: 1 prevented SAR failure ($2–5M opportunity cost) ÷ $250K/year = breakeven in 3 years worst case.

---

## 11. PEOPLE / CONTEXT

- **Founder:** Shubham Agarwal, building Saarthi as part of Pratyax
- **Email:** delivering.innovation@gmail.com
- **GitHub:** github.com/deliveringinnovation
- **Target conference:** Indian DefTech / Naval Commanders Conference (May 2026)
- **Pitch deck:** See `SAARTHI-SLIDES-MANUAL-BUILD.md` in parent directory (Google Slides build guide)

---

## 12. WHAT YOU (CODEX) SHOULD DO FIRST

1. **Run it.** `npm install && npm run dev`. Open http://localhost:5180. Click each incident. Click DISPATCH. Click fleet rows. Click PRINT OPORD. Toggle day/night. Get a feel.
2. **Read `allocation.js` end to end.** This is the core IP. Understand POS = POC × POD math. Understand the 4 weighted factors. Understand the 3 hard constraints. Understand the survival window logic.
3. **Read `AppV7.jsx`.** Note all data is hardcoded constants at the top. Note `useMemo` recomputes allocation when incident changes.
4. **Read `MapV7.jsx`.** Note MapLibre layers (drift-halo, drift-dots, centroid, lkp-cross, asset-circles, route-lines). Note theme toggle updates paint properties.
5. **Read `FleetPanel.jsx`.** Note fleet hierarchy: parent ships have child platforms (helos/RHIBs/UAVs). Click parent row → open sortie modal.
6. **Pick a roadmap item.** Backend is highest leverage; OpenDrift is highest credibility win; AIS feed is fastest to prototype.
7. **Don't refactor for the sake of refactoring.** Founder values shipping over architecture purity. Three clear lines beat one magic line. No comments unless WHY is non-obvious.
8. **Match the tactical aesthetic.** Amber day, deep red night, tabular numbers, military typography. No emoji, no rounded cards, no gradients.

---

## 13. CRITICAL CONSTRAINTS / FOUNDER PREFERENCES

- **Shipping > theorizing.** Build the smallest version that proves the idea.
- **Doctrine first.** Allocation logic is real; UI serves doctrine, not the reverse.
- **Transparency = trust.** Every recommendation must be explainable. No black-box ML in the recommendation path.
- **No fluff in commits/PRs.** Conventional, terse commit messages. PR titles describe what + why in one line.
- **Tactical UI = readable from across a war room.** Not pretty for screenshots; legible at distance.
- **No mock data once backend ships.** Real AIS, real weather, real assets. Demo data is for demos only.
- **Indian Navy first customer.** Design assumptions: Arabian Sea / Bay of Bengal, IST timestamps, IAMSAR doctrine, Indian Navy + Coast Guard fleet composition.

---

**End of handover. Questions? Read the code first, ask second. The doctrine is in `allocation.js`. Everything else is plumbing.**
