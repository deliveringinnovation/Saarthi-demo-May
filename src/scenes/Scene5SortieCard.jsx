export default function Scene5SortieCard() {
  return (
    <div className="scene">
      <h2>Sortie Card — IAMSAR Search Action Message</h2>

      <div className="sortie-card">{`PRATYAX DYNAMICS — SEARCH ACTION MESSAGE (SAM)
Per IAMSAR Vol II, Chapter 3

MISSION ID:    SENTINEL-001-TRAWLER-ARPITA
DTG:           011430Z MAY 2026
PRIORITY:      IMMEDIATE (18 POB, medical)

── SITUATION ──
Fishing trawler "Arpita" reported engine fire.
POB: 18 | Estimated drift: 10.4°N 73.6°E @ T+3h
Object type: Capsized hull + survivors in PFDs
Cyclone conditions, visibility 2 nm

── TASKING ──
Asset:         INS KOLKATA (Destroyer)
Helo:          Sikorsky Sea King (6-person capacity)

── NAVIGATION ──
Departure:     1435Z from Fleet Anchorage
Waypoint 1:    10.1°N 73.9°E (sector datum)
Waypoint 2:    10.4°N 73.6°E (drift center T+2.5h)
Pattern:       CREEPING LINE (Helo only)
Start:         10.5°N 73.5°E
Leg length:    6 nm
Track spacing: 0.5 nm (sweep width 1.2 nm @ POD 84%)

── ENDURANCE ──
Helo fuel:     2100 kg (4.2-hour endurance)
Transit out:   0.8h | On-task: 1.0h | Return: 0.8h | Reserve: 1.6h
Margin:        50% (can loiter additional 1.6h if needed)

── SIGNALS ──
Primary:       156.8 MHz (VHF, fleet common)
Secondary:     4125 MHz (SSB, relay through Vikram)
Emergency:     121.5 MHz (helo guard frequency)`}</div>

      <div style={{ marginTop: '24px', padding: '16px', background: 'rgba(122, 196, 214, 0.05)', borderLeft: '2px solid #7AC4D6', borderRadius: '4px' }}>
        <div style={{ fontSize: '13px', color: '#E6E8EB' }}>
          ✓ Card appears instantly (no loading)<br/>
          ✓ Commander can print it or send to Kolkata's C.O. via ship-net<br/>
          ✓ Crew has EXACT navigation, signals, fuel math<br/>
          ✓ No ambiguity. No radio calls back asking "how long?"
        </div>
      </div>
    </div>
  )
}
