import React, { useState, useMemo, useRef } from 'react'
import MapV7 from './components/MapV7'
import FleetPanel from './components/FleetPanel'
import { allocateMission } from './allocation'
import './styles-v7.css'

// ─── Scenario data ─────────────────────────────────────────────────────────
const INCIDENTS = [
  {
    id: 'arpita',
    name: 'MV ARPITA',
    type: 'Fishing Trawler',
    vessel_type: 'fishing_trawler',
    pob: 18,
    lkp_lat: 14.82,
    lkp_lon: 72.96,
    condition: 'Engine fire, drifting',
    severity: 'CRITICAL',
    reported_at: '1430 hrs',
  },
  {
    id: 'epirb',
    name: 'EPIRB ALPHA',
    type: 'Life Raft (suspected)',
    vessel_type: 'life_raft',
    pob: 5,
    lkp_lat: 13.44,
    lkp_lon: 73.88,
    condition: 'EPIRB activation, no comms',
    severity: 'HIGH',
    reported_at: '1412 hrs',
  },
  {
    id: 'kaveri',
    name: 'MV KAVERI',
    type: 'Cargo Vessel',
    vessel_type: 'cargo_vessel',
    pob: 32,
    lkp_lat: 15.65,
    lkp_lon: 71.20,
    condition: 'Capsized, crew in water',
    severity: 'CRITICAL',
    reported_at: '1318 hrs',
  },
  {
    id: 'piw_delta',
    name: 'PIW DELTA',
    type: 'Person in Water',
    vessel_type: 'person_in_water',
    pob: 2,
    lkp_lat: 12.88,
    lkp_lon: 74.52,
    condition: 'Fishing boat capsized, 2 PIW',
    severity: 'HIGH',
    reported_at: '1501 hrs',
  },
  {
    id: 'sudarshan',
    name: 'MV SUDARSHAN',
    type: 'Container Ship',
    vessel_type: 'cargo_vessel',
    pob: 24,
    lkp_lat: 16.30,
    lkp_lon: 73.10,
    condition: 'Flooding, loss of propulsion',
    severity: 'MEDIUM',
    reported_at: '1355 hrs',
  },
]

const ENVIRONMENT = {
  wind_speed_kt: 18,
  wind_direction_deg: 240,
  current_speed_kt: 1.2,
  current_direction_deg: 180,
  sea_state: 4,
}

const ASSETS = [
  { id: 'kolkata',  name: 'INS Kolkata',   class: 'destroyer',          position_lat: 15.95, position_lon: 71.48, speed_kt: 20,  endurance_hours: 48, rescue_capacity: 500,  status: 'ACTIVE',      helicopters_onboard: 1 },
  { id: 'vikram',   name: 'INS Vikram',    class: 'frigate',             position_lat: 13.55, position_lon: 73.92, speed_kt: 16,  endurance_hours: 72, rescue_capacity: 1200, status: 'ACTIVE',      helicopters_onboard: 2 },
  { id: 'kamorta',  name: 'INS Kamorta',   class: 'corvette',            position_lat: 14.20, position_lon: 72.10, speed_kt: 18,  endurance_hours: 24, rescue_capacity: 200,  status: 'MAINTENANCE', helicopters_onboard: 0 },
  { id: 'shaurya',  name: 'ICGS Shaurya',  class: 'patrol_boat',         position_lat: 15.10, position_lon: 73.75, speed_kt: 26,  endurance_hours: 16, rescue_capacity: 150,  status: 'ACTIVE',      helicopters_onboard: 0 },
  { id: 'samudra',  name: 'ICGS Samudra',  class: 'patrol_boat',         position_lat: 12.95, position_lon: 74.80, speed_kt: 22,  endurance_hours: 20, rescue_capacity: 120,  status: 'ACTIVE',      helicopters_onboard: 0 },
  { id: 'dornier',  name: 'Dornier 228',   class: 'aircraft_maritime',   position_lat: 15.48, position_lon: 73.83, speed_kt: 150, endurance_hours: 5,  rescue_capacity: 0,    status: 'ACTIVE',      helicopters_onboard: 0 },
  { id: 'p8i',      name: 'P-8I Poseidon', class: 'aircraft_maritime',   position_lat: 13.07, position_lon: 80.27, speed_kt: 440, endurance_hours: 10, rescue_capacity: 0,    status: 'ACTIVE',      helicopters_onboard: 0 },
  { id: 'chetak_cg',name: 'CG Chetak',     class: 'aircraft_helicopter', position_lat: 15.48, position_lon: 73.83, speed_kt: 100, endurance_hours: 3,  rescue_capacity: 6,    status: 'ACTIVE',      helicopters_onboard: 0 },
]

export default function AppV7() {
  const [theme, setTheme] = useState('day')
  const [active_incident_id, setActiveIncidentId] = useState('arpita')
  const [sortie_asset, setSortieAsset] = useState(null)
  const [audit_log, setAuditLog] = useState([
    { t: '1318:00', msg: 'Incident reported: MV Kaveri', kind: 'system' },
    { t: '1355:00', msg: 'Incident reported: MV Sudarshan', kind: 'system' },
    { t: '1412:00', msg: 'Incident reported: EPIRB Alpha', kind: 'system' },
    { t: '1430:00', msg: 'Incident reported: MV Arpita', kind: 'system' },
    { t: '1430:07', msg: 'Drift simulation complete · 200 particles', kind: 'system' },
    { t: '1430:12', msg: 'Allocation computed', kind: 'system' },
    { t: '1501:00', msg: 'Incident reported: PIW Delta', kind: 'system' },
  ])

  const active_incident = INCIDENTS.find((i) => i.id === active_incident_id)
  const scenario = { incident: active_incident, environment: ENVIRONMENT, assets: ASSETS }

  const allocation = useMemo(
    () => allocateMission(active_incident, ASSETS, scenario),
    [active_incident_id]
  )

  const dispatch = () => {
    if (!allocation.primary) return
    const now = new Date()
    const t = `${now.getHours().toString().padStart(2, '0')}${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
    setAuditLog((log) => [
      ...log,
      { t, msg: `► DISPATCH ${allocation.primary.asset.name.toUpperCase()} → ${active_incident.name} · POS ${(allocation.primary.pos * 100).toFixed(0)}%`, kind: 'dispatch' },
    ])
  }

  const printLog = () => {
    const win = window.open('', '_blank')
    const rows = audit_log.map(e =>
      `<tr class="${e.kind}"><td>${e.t}</td><td>${e.msg}</td></tr>`
    ).join('')
    win.document.write(`
      <html><head><title>SAARTHI Decision Log</title>
      <style>
        body { font-family: monospace; font-size: 12px; margin: 24px; }
        h2 { font-size: 14px; margin-bottom: 8px; }
        table { border-collapse: collapse; width: 100%; }
        td { border: 1px solid #ccc; padding: 4px 8px; }
        tr.dispatch td { font-weight: bold; background: #fff3cd; }
        tr.system td:first-child { color: #666; }
        .meta { font-size: 11px; color: #666; margin-bottom: 16px; }
      </style></head><body>
      <h2>SAARTHI OPCON — Decision Log</h2>
      <div class="meta">Plan ID: PL-2026-05-02-001 | Printed: ${new Date().toLocaleString()}</div>
      <table><thead><tr><th>Time</th><th>Event</th></tr></thead><tbody>${rows}</tbody></table>
      </body></html>
    `)
    win.document.close()
    win.print()
  }

  const printOpord = () => {
    const inc = active_incident
    const alloc = allocation
    const win = window.open('', '_blank')
    const asset_rows = alloc.allocations.map(a => `
      <tr>
        <td>${a.asset.name}</td>
        <td>${a.asset.class}</td>
        <td>${a.status}</td>
        <td>${a.status === 'ELIGIBLE' ? (a.pos * 100).toFixed(0) + '%' : '—'}</td>
        <td>${a.status === 'ELIGIBLE' ? a.transit_hours.toFixed(1) + 'h' : a.reason || '—'}</td>
      </tr>
    `).join('')
    win.document.write(`
      <html><head><title>SAARTHI OPORD</title>
      <style>
        body { font-family: Arial, sans-serif; font-size: 12px; margin: 32px; }
        h1 { font-size: 16px; margin: 0 0 4px; }
        h2 { font-size: 13px; margin: 16px 0 6px; border-bottom: 1px solid #000; }
        table { border-collapse: collapse; width: 100%; margin-top: 8px; }
        th, td { border: 1px solid #999; padding: 5px 8px; text-align: left; }
        th { background: #eee; }
        .header-block { display: flex; justify-content: space-between; }
        .label { font-weight: bold; }
        .section { margin: 12px 0; }
        .severity-CRITICAL { color: #c00; font-weight: bold; }
        .severity-HIGH { color: #d60; font-weight: bold; }
        .severity-MEDIUM { color: #666; }
        .sig-line { margin-top: 40px; border-top: 1px solid #000; width: 200px; }
      </style></head><body>
      <div class="header-block">
        <div><h1>OPERATIONS ORDER — MARITIME SAR</h1><div>Plan ID: PL-2026-05-02-001</div></div>
        <div style="text-align:right"><div><b>SAARTHI OPCON</b></div><div>Printed: ${new Date().toLocaleString()}</div></div>
      </div>
      <h2>1. SITUATION</h2>
      <div class="section">
        <span class="label">Incident:</span> <span class="severity-${inc.severity}">${inc.severity}</span> — ${inc.name} (${inc.type})<br>
        <span class="label">LKP:</span> ${inc.lkp_lat.toFixed(4)}°N ${inc.lkp_lon.toFixed(4)}°E &nbsp;|&nbsp;
        <span class="label">POB:</span> ${inc.pob} &nbsp;|&nbsp;
        <span class="label">Reported:</span> ${inc.reported_at}<br>
        <span class="label">Condition:</span> ${inc.condition}
      </div>
      <h2>2. ENVIRONMENT</h2>
      <div class="section">
        Wind ${ENVIRONMENT.wind_speed_kt} kt @ ${ENVIRONMENT.wind_direction_deg}° &nbsp;|&nbsp;
        Current ${ENVIRONMENT.current_speed_kt} kt @ ${ENVIRONMENT.current_direction_deg}° &nbsp;|&nbsp;
        Sea State ${ENVIRONMENT.sea_state}
      </div>
      <h2>3. ALLOCATION</h2>
      <div class="section">
        <span class="label">Confidence:</span> ${alloc.confidence} &nbsp;|&nbsp;
        <span class="label">POC:</span> ${(alloc.poc * 100).toFixed(0)}%<br><br>
        ${alloc.primary ? `<b>PRIMARY: ${alloc.primary.asset.name}</b> — ETA ${alloc.primary.transit_hours.toFixed(1)}h · POS ${(alloc.primary.pos * 100).toFixed(0)}%<br><i>${alloc.primary.rationale}</i>` : 'No primary asset available'}
      </div>
      <h2>4. ASSET STATUS</h2>
      <table><thead><tr><th>Asset</th><th>Class</th><th>Status</th><th>POS</th><th>ETA / Reason</th></tr></thead>
      <tbody>${asset_rows}</tbody></table>
      <h2>5. COMMANDER'S INTENT</h2>
      <div class="section">Execute immediate SAR operations at LKP. Establish search pattern per IAMSAR Vol II. Coordinate with RCC Mumbai.</div>
      <div class="sig-line"></div>
      <div>Commanding Officer &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Date/Time: _____________</div>
      </body></html>
    `)
    win.document.close()
    win.print()
  }

  return (
    <div className={`saarthi-v7 theme-${theme}`}>
      {/* HEADER */}
      <header className="header-v7">
        <div className="brand">
          <span className="brand-product">SAARTHI</span>
          <span className="brand-company">by Pratyax</span>
        </div>

        <div className="incident-strip">
          <span className={`severity-badge ${active_incident.severity.toLowerCase()}`}>
            {active_incident.severity}
          </span>
          <span className="incident-strip-name">{active_incident.name}</span>
          <span className="incident-strip-meta">{active_incident.pob} POB · {active_incident.condition}</span>
          <span className="incident-strip-coords">{active_incident.lkp_lat.toFixed(2)}°N {active_incident.lkp_lon.toFixed(2)}°E</span>
          <span className="incident-strip-time">{active_incident.reported_at}</span>
        </div>

        <div className="header-controls">
          <div
            className={`theme-toggle ${theme}`}
            onClick={() => setTheme(theme === 'day' ? 'night' : 'day')}
            title="Toggle day/night"
          >
            <span className="toggle-icon">{theme === 'day' ? '☀' : '🌙'}</span>
            <span>{theme === 'day' ? 'DAY' : 'NIGHT'}</span>
          </div>
          <div className={`conf-badge ${allocation.confidence?.toLowerCase()}`}>{allocation.confidence}</div>
        </div>
      </header>

      {/* MAIN ROW */}
      <div className="main-row">
        {/* LEFT: Incidents */}
        <aside className="col-incidents">
          <div className="col-label">INCIDENTS <span className="col-count">· {INCIDENTS.length}</span></div>
          {INCIDENTS.map((inc) => (
            <button
              key={inc.id}
              className={`incident-card ${inc.id === active_incident_id ? 'active' : ''} ${inc.severity.toLowerCase()}`}
              onClick={() => setActiveIncidentId(inc.id)}
            >
              <div className="ic-row1">
                <span className={`ic-sev ${inc.severity.toLowerCase()}`}>{inc.severity}</span>
                <span className="ic-time">{inc.reported_at}</span>
              </div>
              <div className="ic-name">{inc.name}</div>
              <div className="ic-meta">{inc.pob} POB · {inc.type}</div>
              <div className="ic-status">{inc.condition}</div>
              <div className="ic-coords">{inc.lkp_lat.toFixed(2)}°N {inc.lkp_lon.toFixed(2)}°E</div>
            </button>
          ))}
        </aside>

        {/* CENTER: Map */}
        <div className="col-map">
          <MapV7 incident={active_incident} assets={ASSETS} scenario={scenario} theme={theme} />

          <div className="map-overlay-wind">
            <div className="wind-arrow" style={{ transform: `rotate(${ENVIRONMENT.wind_direction_deg}deg)` }}>↑</div>
            <div className="wind-label">{ENVIRONMENT.wind_speed_kt} kt</div>
          </div>

          <div className="map-overlay-legend">
            <span>● LKP</span>
            <span>⬤ Drift Cloud</span>
            <span>◎ MPP</span>
            <span>▲ Assets</span>
          </div>
        </div>

        {/* RIGHT: Allocation */}
        <aside className="col-allocation">
          <div className="col-label">ALLOCATION</div>

          {allocation.primary ? (
            <div className="alloc-card">
              <div className="alloc-rank">PRIMARY · RANK 1</div>
              <div className="alloc-asset-name">{allocation.primary.asset.name}</div>
              <div className="alloc-asset-class">{allocation.primary.asset.class}</div>

              <div className="alloc-metrics">
                <div className="am-cell">
                  <div className="am-label">ETA</div>
                  <div className="am-value">{allocation.primary.transit_hours.toFixed(1)}<span className="am-unit">h</span></div>
                </div>
                <div className="am-cell">
                  <div className="am-label">POD</div>
                  <div className="am-value">{(allocation.primary.pod * 100).toFixed(0)}<span className="am-unit">%</span></div>
                </div>
                <div className="am-cell highlight">
                  <div className="am-label">POS</div>
                  <div className="am-value">{(allocation.primary.pos * 100).toFixed(0)}<span className="am-unit">%</span></div>
                </div>
              </div>

              <div className="alloc-rationale">{allocation.primary.rationale}</div>

              {allocation.primary.factors && (
                <div className="alloc-factors">
                  {Object.entries(allocation.primary.factors).map(([k, f]) => (
                    <div key={k} className="fac-row">
                      <div className="fac-name">{f.label}</div>
                      <div className="fac-track"><div className="fac-fill" style={{ width: `${f.value * 100}%` }} /></div>
                      <div className="fac-val">{(f.value * 100).toFixed(0)}%</div>
                    </div>
                  ))}
                </div>
              )}

              <button className="btn-dispatch" onClick={dispatch}>
                DISPATCH {allocation.primary.asset.name.toUpperCase()}
              </button>

              {allocation.alternative && (
                <div className="alt-summary">
                  <div className="alt-label">ALTERNATIVE</div>
                  <div className="alt-row">
                    <span className="alt-name">{allocation.alternative.asset.name}</span>
                    <span className="alt-pos">{(allocation.alternative.pos * 100).toFixed(0)}% POS</span>
                    <span className="alt-regret">−{((allocation.primary.pos - allocation.alternative.pos) * 100).toFixed(0)}%</span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="no-rec">No suitable assets available</div>
          )}
        </aside>
      </div>

      {/* BOTTOM: Fleet panel */}
      <div className="bottom-row">
        <FleetPanel allocations={allocation.allocations} onSortie={setSortieAsset} />

        <div className="audit-strip">
          <div className="audit-strip-header">
            <div className="col-label">DECISION LOG</div>
            <button className="btn-print-log" onClick={printLog}>PRINT LOG</button>
          </div>
          <div className="audit-scroll">
            {audit_log.map((entry, i) => (
              <div key={i} className={`audit-entry ${entry.kind}`}>
                <span className="audit-t">{entry.t}</span>
                <span className="audit-m">{entry.msg}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="footer-v7">
        <span>Plan ID: PL-2026-05-02-001</span>
        <span>Sea State: {ENVIRONMENT.sea_state} · Wind: {ENVIRONMENT.wind_speed_kt} kt @ {ENVIRONMENT.wind_direction_deg}°</span>
        <button className="btn-print-v7" onClick={printOpord}>PRINT OPORD</button>
      </footer>

      {/* SORTIE CARD MODAL */}
      {sortie_asset && (
        <SortieCard
          asset={sortie_asset}
          allocation={allocation.allocations.find(a => a.asset.id === sortie_asset.id)}
          incident={active_incident}
          environment={ENVIRONMENT}
          onClose={() => setSortieAsset(null)}
        />
      )}
    </div>
  )
}

function SortieCard({ asset, allocation, incident, environment, onClose }) {
  const printCard = () => {
    const win = window.open('', '_blank')
    const alloc_status = allocation?.status === 'ELIGIBLE'
    win.document.write(`
      <html><head><title>Sortie Card — ${asset.name}</title>
      <style>
        body { font-family: Arial, sans-serif; font-size: 12px; margin: 32px; }
        h1 { font-size: 14px; margin: 0 0 4px; }
        table { border-collapse: collapse; width: 100%; margin: 8px 0; }
        th, td { border: 1px solid #999; padding: 5px 8px; }
        th { background: #eee; text-align: left; width: 40%; }
        .header-row { display: flex; justify-content: space-between; margin-bottom: 12px; }
        .sig-line { margin-top: 32px; border-top: 1px solid #000; width: 200px; display: inline-block; }
      </style></head><body>
      <div class="header-row">
        <div><h1>SORTIE CARD — ${asset.name.toUpperCase()}</h1><div>Plan ID: PL-2026-05-02-001</div></div>
        <div style="text-align:right">SAARTHI OPCON<br>${new Date().toLocaleString()}</div>
      </div>
      <table>
        <tr><th>Asset</th><td>${asset.name}</td></tr>
        <tr><th>Class</th><td>${asset.class}</td></tr>
        <tr><th>Status</th><td>${asset.status}</td></tr>
        <tr><th>Incident</th><td>${incident.name} — ${incident.severity}</td></tr>
        <tr><th>LKP Coordinates</th><td>${incident.lkp_lat.toFixed(4)}°N ${incident.lkp_lon.toFixed(4)}°E</td></tr>
        <tr><th>POB</th><td>${incident.pob}</td></tr>
        <tr><th>Condition</th><td>${incident.condition}</td></tr>
        <tr><th>ETA (transit)</th><td>${alloc_status ? allocation.transit_hours.toFixed(1) + ' hours' : 'N/A'}</td></tr>
        <tr><th>Distance to LKP</th><td>${alloc_status ? allocation.distance_nm.toFixed(0) + ' nm' : 'N/A'}</td></tr>
        <tr><th>P(Detection)</th><td>${alloc_status ? (allocation.pod * 100).toFixed(0) + '%' : 'N/A'}</td></tr>
        <tr><th>P(Success)</th><td>${alloc_status ? (allocation.pos * 100).toFixed(0) + '%' : 'N/A'}</td></tr>
        <tr><th>Rescue Capacity</th><td>${asset.rescue_capacity > 0 ? asset.rescue_capacity + ' persons' : 'Search only'}</td></tr>
        <tr><th>Endurance</th><td>${asset.endurance_hours} hours</td></tr>
        <tr><th>Speed</th><td>${asset.speed_kt} kt</td></tr>
        <tr><th>Wind</th><td>${environment.wind_speed_kt} kt @ ${environment.wind_direction_deg}°</td></tr>
        <tr><th>Sea State</th><td>${environment.sea_state}</td></tr>
        ${asset.helicopters_onboard > 0 ? `<tr><th>Embarked Helo</th><td>${asset.helicopters_onboard} × SeaKing</td></tr>` : ''}
      </table>
      ${alloc_status && allocation.rationale ? `<p style="font-size:11px;color:#333"><b>Commander's Rationale:</b> ${allocation.rationale}</p>` : ''}
      <br>
      <div class="sig-line"></div>&nbsp;&nbsp;CO Signature &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
      <div class="sig-line"></div>&nbsp;&nbsp;Date/Time
      </body></html>
    `)
    win.document.close()
    win.print()
  }

  return (
    <div className="sortie-overlay" onClick={onClose}>
      <div className="sortie-card" onClick={e => e.stopPropagation()}>
        <div className="sortie-header">
          <div>
            <div className="sortie-title">{asset.name}</div>
            <div className="sortie-class">{asset.class}</div>
          </div>
          <button className="sortie-close" onClick={onClose}>✕</button>
        </div>

        <div className="sortie-body">
          {allocation?.status === 'ELIGIBLE' ? (
            <>
              <div className="sortie-metrics">
                <div className="sm-cell"><div className="sm-label">DIST</div><div className="sm-val">{allocation.distance_nm.toFixed(0)}<span>nm</span></div></div>
                <div className="sm-cell"><div className="sm-label">ETA</div><div className="sm-val">{allocation.transit_hours.toFixed(1)}<span>h</span></div></div>
                <div className="sm-cell"><div className="sm-label">POD</div><div className="sm-val">{(allocation.pod * 100).toFixed(0)}<span>%</span></div></div>
                <div className="sm-cell highlight"><div className="sm-label">POS</div><div className="sm-val">{(allocation.pos * 100).toFixed(0)}<span>%</span></div></div>
              </div>

              <div className="sortie-rows">
                <div className="sr-row"><span>Incident</span><span>{incident.name}</span></div>
                <div className="sr-row"><span>LKP</span><span>{incident.lkp_lat.toFixed(4)}°N {incident.lkp_lon.toFixed(4)}°E</span></div>
                <div className="sr-row"><span>POB</span><span>{incident.pob}</span></div>
                <div className="sr-row"><span>Condition</span><span>{incident.condition}</span></div>
                <div className="sr-row"><span>Rescue Cap.</span><span>{asset.rescue_capacity > 0 ? asset.rescue_capacity + ' pers' : 'Search only'}</span></div>
                <div className="sr-row"><span>Endurance</span><span>{asset.endurance_hours}h</span></div>
                {asset.helicopters_onboard > 0 && (
                  <div className="sr-row"><span>Embarked Helo</span><span>{asset.helicopters_onboard} × SeaKing</span></div>
                )}
              </div>

              {allocation.rationale && (
                <div className="sortie-rationale">{allocation.rationale}</div>
              )}
            </>
          ) : (
            <div className="sortie-eliminated">
              <div className="elim-label">NOT ELIGIBLE</div>
              <div className="elim-reason">{allocation?.reason || asset.status}</div>
            </div>
          )}
        </div>

        <div className="sortie-footer">
          <button className="btn-print-sortie" onClick={printCard}>PRINT SORTIE CARD</button>
        </div>
      </div>
    </div>
  )
}
