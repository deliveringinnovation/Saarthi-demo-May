# SAARTHI DEMO — BUILD PLAN (Token-Preserved)

## DIRECTORY STRUCTURE
```
Saarthi-DEMO/
├── frontend/
│   ├── index.html
│   ├── src/
│   │   ├── main.jsx (React root)
│   │   ├── App.jsx (orchestrates demo scenes)
│   │   ├── styles.css (Pratyax theme)
│   │   ├── scenes/
│   │   │   ├── Scene1Opening.jsx
│   │   │   ├── Scene2AlertLands.jsx
│   │   │   ├── Scene3DriftViz.jsx
│   │   │   ├── Scene4Allocation.jsx
│   │   │   ├── Scene5SortieCard.jsx
│   │   │   ├── Scene6WhatIf.jsx
│   │   │   ├── Scene7AuditTrail.jsx
│   │   │   ├── Scene8Offline.jsx
│   │   │   ├── Scene9Alternatives.jsx
│   │   │   └── Scene10Close.jsx
│   │   └── components/
│   │       ├── DriftMap.jsx
│   │       ├── AllocationCard.jsx
│   │       ├── SortieCard.jsx
│   │       ├── AuditLog.jsx
│   │       └── WhatIfPanel.jsx
├── backend/
│   └── main.py (from War room, USE AS-IS)
├── package.json
├── vite.config.js
└── index.html
```

## COLOR PALETTE (Pratyax)
```css
--ink:       #06080A    (dark bridge background)
--ink-2:     #0B0E12    (card backgrounds)
--graphite:  #12161C    (borders, subtle panels)
--steel:     #A8B2BC    (labels, dim text)
--bone:      #E6E8EB    (primary text)
--signal:    #7AC4D6    (accent blue, POD/POS numbers)
--warn:      #E8A663    (alert orange, T+6h drift)
--crit:      #E85A5A    (red, critical alerts)
```

## FONTS
- Display: Space Grotesk (headings, asset names, metrics)
- Body: Inter (descriptions, rationale)
- Mono: JetBrains Mono (timestamps, hashes, technical details)

## KEY COMPONENTS (Pseudo-code)

### App.jsx
```jsx
export default function App() {
  const [sceneIndex, setSceneIndex] = useState(0)
  const scenes = [
    <Scene1Opening />,
    <Scene2AlertLands />,
    <Scene3DriftViz onNext={() => setSceneIndex(2)} />,
    // ... etc
  ]
  
  return (
    <div className="bridge-ui">
      {scenes[sceneIndex]}
      <SceneNav current={sceneIndex} total={scenes.length} />
    </div>
  )
}
```

### styles.css
- `.bridge-ui` — full viewport, dark ink background, grid layout
- `.scene` — padding 32px, centered content
- `.metric-card` — signal blue border, mono font, right-aligned numbers
- `.alert-banner` — crit red, uppercase, blinking dot indicator
- `.drift-heatmap` — SVG gradient overlay on MapLibre, 3 ellipses (T+1h/3h/6h)
- `.sortie-card` — bordered box, mono timestamps, structured JSON payload
- `.audit-row` — chain link indicator, hash preview on hover

### DriftViz.jsx
```jsx
// Show map with 3 time-horizon ellipses
// Click T+3h → expand details (leeway diagram, POC %)
// Interactive: Tooltip shows "95% POC at T+3h"
```

### AllocationCard.jsx
```jsx
// Show primary recommendation (Kolkata) + metric trio (ETA/POD/POS)
// Hover "Rationale" → expand to show MILP math
// Show alternative card below (Vikram, grayed out)
```

### SortieCard.jsx
```jsx
// Render SAM template from DEMO_SCRIPT
// Pre-filled: asset name, navigation waypoints, signals, endurance math
// Button: "PRINT SORTIE" → window.print() with print-only CSS
```

### AuditLog.jsx
```jsx
// Render Merkle chain as table
// Rows: timestamp | actor | action | hash
// Click row → JSON payload overlay
// Visual: chain links between rows (→ → →)
```

### WhatIfPanel.jsx
```jsx
// Two columns: Baseline vs Override
// Baseline: Kolkata (POS 0.78, conf 94%)
// Override: Vikram (POS 0.79, conf 92%, regret +0.04)
// Show comparison arrows, confidence deltas
```

## DEMO DATA (Hardcoded)
```javascript
const SCENARIO = {
  alert: {
    vessel: "Fishing trawler Arpita",
    pob: 18,
    type: "engine fire",
    lkp: { lat: 10.2, lon: 73.8 },
    time_since_distress_min: 2,
    urgency: 9.5
  },
  weather: {
    wind_kts: 35,
    wind_dir: 210,
    current_kts: 2.5,
    current_dir: 195,
    visibility_nm: 2.0,
    sea_state: 5
  },
  drift: {
    object_type: "capsized_trawler",
    leeway_dwl: 0.03,
    divergence_deg: 17,
    particles: 5000
  },
  ellipses: [
    { time_h: 1, area_nm2: 8, poc: 0.78, color: "signal" },
    { time_h: 3, area_nm2: 24, poc: 0.95, color: "warn" },
    { time_h: 6, area_nm2: 72, poc: 0.98, color: "crit" }
  ],
  allocation: {
    primary: { asset: "INS Kolkata", eta_h: 2.1, pod: 0.84, pos: 0.78, conf: 0.94 },
    alternative: { asset: "INS Vikram", eta_h: 2.9, pod: 0.86, pos: 0.79, conf: 0.92 }
  },
  sortie: {
    mission_id: "SENTINEL-001-TRAWLER-ARPITA",
    dtg: "011430Z MAY 2026",
    asset: "INS KOLKATA",
    helo: "Sikorsky Sea King",
    pattern: "CREEPING LINE",
    fuel: { capacity_kg: 2100, endurance_h: 4.2, reserved_h: 1.6 }
  },
  audit: [
    { ts: "1430Z", actor: "SYSTEM", action: "DISTRESS_ALERT", hash: "GENESIS" },
    { ts: "1431Z", actor: "SYSTEM", action: "DRIFT_CALCULATED", hash: "HASH_001" },
    { ts: "1432Z", actor: "SYSTEM", action: "ALLOCATION_OPTIMIZED", hash: "HASH_002" },
    // ... etc
  ]
}
```

## BUILD STEPS (Sequential, No Parallels)

1. **npm install** (1 min)
2. **Create index.html** boilerplate (2 min)
3. **Create styles.css** with Pratyax theme (5 min)
4. **Create src/main.jsx** entry (1 min)
5. **Create src/App.jsx** with scene orchestration (5 min)
6. **Create Scene1Opening.jsx through Scene10Close.jsx** (25 min, 2-3 min each)
7. **Create component library** (DriftMap, AllocationCard, SortieCard, AuditLog, WhatIfPanel) (20 min)
8. **Wire navigation** (prev/next buttons between scenes) (3 min)
9. **Test on localhost:5180** (5 min)
10. **Polish styling** (responsive, dark mode, print CSS for sortie) (10 min)

**Total: ~80 minutes solo. 40 minutes with 2x parallelization (scenes + components).**

## PRINT CSS
```css
@media print {
  .bridge-ui, .scene-nav, .btn { display: none; }
  .sortie-card { display: block; page-break-after: always; }
  .sortie-card { border: 1px solid black; padding: 20px; }
}
```

## NEXT SESSION CHECKLIST
- [ ] npm install
- [ ] Create all 10 scene JSX files
- [ ] Create 5 component JSX files
- [ ] Wire App.jsx scene navigation
- [ ] Test scenes 1-3 (opening, alert, drift)
- [ ] Test scenes 4-7 (allocation, sortie, whatif, audit)
- [ ] Test scenes 8-10 (offline, alternatives, close)
- [ ] Print test (sortie card)
- [ ] Video capture of full demo flow
- [ ] Commit to git
- [ ] Ready to demo on ship

## ESTIMATED REMAINING WORK
- Frontend: 80 minutes (scenes + components + styling)
- Backend: 0 (use existing from War room)
- Testing: 20 minutes
- **Total: 100 minutes (< 2 hours)**

## CRITICAL DEPENDENCIES
- Backend must serve drift/allocation/audit endpoints (/drift, /allocation, /audit)
- Frontend uses fetch() to these endpoints (will stub in App.jsx if backend not ready)
- Pratyax branding assets (fonts) load from Google Fonts (no local files needed)
- Print CSS must hide nav, show sortie card only

---
**Status:** Ready to build. All design decisions locked. All copy written. All data structures defined. Just code the scenes.
