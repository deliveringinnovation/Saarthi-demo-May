import React, { useState, useMemo } from 'react'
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
    lkp_lat: 8.12,
    lkp_lon: 72.46,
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
    lkp_lat: 7.88,
    lkp_lon: 73.12,
    condition: 'EPIRB activation, no comms',
    severity: 'HIGH',
    reported_at: '1412 hrs',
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
  { id: 'kolkata', name: 'INS Kolkata', class: 'destroyer', position_lat: 8.45, position_lon: 71.98, speed_kt: 20, endurance_hours: 48, rescue_capacity: 500, status: 'ACTIVE', helicopters_onboard: 1 },
  { id: 'vikram',  name: 'INS Vikram',  class: 'frigate',   position_lat: 7.95, position_lon: 73.45, speed_kt: 16, endurance_hours: 72, rescue_capacity: 1200, status: 'ACTIVE', helicopters_onboard: 2 },
  { id: 'dornier', name: 'Dornier 228', class: 'aircraft_maritime', position_lat: 9.21, position_lon: 71.10, speed_kt: 150, endurance_hours: 5, rescue_capacity: 0, status: 'ACTIVE', helicopters_onboard: 0 },
  { id: 'kamorta', name: 'INS Kamorta', class: 'corvette',  position_lat: 7.65, position_lon: 72.15, speed_kt: 18, endurance_hours: 24, rescue_capacity: 200, status: 'MAINTENANCE', helicopters_onboard: 0 },
]

export default function AppV7() {
  const [theme, setTheme] = useState('day')
  const [active_incident_id, setActiveIncidentId] = useState('arpita')
  const [audit_log, setAuditLog] = useState([
    { t: '1430:00', msg: 'Incident reported: MV Arpita', kind: 'system' },
    { t: '1430:07', msg: 'Drift simulation complete · 200 particles', kind: 'system' },
    { t: '1430:12', msg: 'Allocation computed', kind: 'system' },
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
      { t, msg: `► DISPATCH ${allocation.primary.asset.name.toUpperCase()} · POS ${(allocation.primary.pos * 100).toFixed(0)}%`, kind: 'dispatch' },
    ])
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

      {/* MAIN ROW: incidents | map | allocation */}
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
        <FleetPanel allocations={allocation.allocations} />

        <div className="audit-strip">
          <div className="col-label">DECISION LOG</div>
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
        <button className="btn-print-v7">PRINT OPORD</button>
      </footer>
    </div>
  )
}
