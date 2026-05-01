import React, { useState, useMemo } from 'react'
import DriftMap from './components/DriftMap'
import AllocationCard from './components/AllocationCard'
import AuditTrail from './components/AuditTrail'
import './styles-v5.css'

// Hardcoded scenario: Arpita incident
const SCENARIO = {
  incident: {
    name: 'Arpita',
    type: 'Fishing Trawler',
    pob: 18,
    lkp_lat: 8.123,
    lkp_lon: 72.456,
    time_hours_ago: 0.5,
  },
  environment: {
    wind_speed_kt: 18,
    wind_direction_deg: 240,
    current_speed_kt: 1.2,
    current_direction_deg: 180,
    sea_state: 4,
  },
  assets: [
    {
      id: 'kolkata',
      name: 'INS Kolkata',
      type: 'Guided-missile destroyer',
      position_lat: 8.234,
      position_lon: 72.123,
      speed_kt: 20,
      endurance_hours: 48,
      rescue_capacity: 500,
    },
    {
      id: 'vikram',
      name: 'INS Vikram',
      type: 'Amphibious assault ship',
      position_lat: 8.456,
      position_lon: 72.789,
      speed_kt: 16,
      endurance_hours: 72,
      rescue_capacity: 1200,
    },
    {
      id: 'dornier',
      name: 'Dornier 228',
      type: 'Maritime patrol aircraft',
      position_lat: 9.012,
      position_lon: 71.234,
      speed_kt: 150,
      endurance_hours: 5,
      rescue_capacity: 0,
    },
  ],
}

// Allocation engine (simplified for demo)
function allocate(scenario, assets) {
  const target = scenario.incident
  const env = scenario.environment

  // Calculate POC (probability of containment - simplified)
  const poc = 0.92

  // Calculate POD for each asset (simplified: based on speed + endurance margin)
  const allocations = assets.map(asset => {
    const distance_nm = Math.sqrt(
      Math.pow(target.lkp_lat - asset.position_lat, 2) +
        Math.pow(target.lkp_lon - asset.position_lon, 2)
    ) * 60
    const transit_hours = distance_nm / asset.speed_kt
    const endurance_margin = asset.endurance_hours - transit_hours

    // Can it reach?
    if (transit_hours > asset.endurance_hours * 0.8) {
      return { asset, pod: 0.1, transit_hours, endurance_margin, can_rescue: false }
    }

    // Can it rescue (capacity)?
    const can_rescue = asset.rescue_capacity >= target.pob
    if (!can_rescue && asset.rescue_capacity === 0) {
      return { asset, pod: 0.65, transit_hours, endurance_margin, can_rescue: false }
    }

    // POD improves with endurance margin + capacity
    let pod = 0.75 + (endurance_margin / 10) * 0.15 + (can_rescue ? 0.09 : 0)
    pod = Math.min(pod, 0.95)

    return { asset, pod, transit_hours, endurance_margin, can_rescue }
  })

  // Rank by POS (POC * POD)
  const ranked = allocations
    .map(a => ({
      ...a,
      pos: poc * a.pod,
      confidence: Math.round((a.pod * 100 + env.wind_speed_kt) % 40) + 80, // Pseudo confidence
    }))
    .sort((a, b) => b.pos - a.pos)

  return { poc, ranked, confidence_primary: ranked[0]?.confidence || 0 }
}

export default function AppV5() {
  const [wind_speed, setWindSpeed] = useState(SCENARIO.environment.wind_speed_kt)
  const [wind_direction, setWindDirection] = useState(
    SCENARIO.environment.wind_direction_deg
  )
  const [override_asset_id, setOverrideAssetId] = useState(null)
  const [show_audit, setShowAudit] = useState(false)
  const [audit_log, setAuditLog] = useState([
    {
      timestamp: '1430 hrs',
      actor: 'SYSTEM',
      action: 'Incident reported: Arpita',
      hash: 'a7f3',
    },
    {
      timestamp: '1430.5 hrs',
      actor: 'DRIFT',
      action: 'POC calculated (92%)',
      hash: 'b2e9',
    },
    {
      timestamp: '1430.7 hrs',
      actor: 'ALLOCATION',
      action: 'PRIMARY: Kolkata (94%)',
      hash: 'c5d1',
    },
  ])

  // Live allocation calculation
  const scenario = {
    ...SCENARIO,
    environment: {
      ...SCENARIO.environment,
      wind_speed_kt: wind_speed,
      wind_direction_deg: wind_direction,
    },
  }

  const { poc, ranked, confidence_primary } = useMemo(
    () => allocate(scenario, SCENARIO.assets),
    [wind_speed, wind_direction]
  )

  // Apply override if selected
  const primary_alloc = override_asset_id
    ? ranked.find(a => a.asset.id === override_asset_id) || ranked[0]
    : ranked[0]
  const alternative_alloc = ranked.find(a => a.asset.id !== primary_alloc.asset.id)

  return (
    <div className="saarthi-v5">
      {/* Header */}
      <header className="header-v5">
        <div className="header-title">SAARTHI OPCON</div>
        <div className="header-info">
          1430 hrs | Incident: {scenario.incident.name} ({scenario.incident.pob} POB)
        </div>
        <div className="header-status">● ACTIVE</div>
      </header>

      {/* Main grid: left + right */}
      <div className="main-grid-v5">
        {/* LEFT PANEL */}
        <div className="panel left-panel-v5">
          <h2>Situation</h2>

          {/* Incident summary */}
          <div className="card-v5">
            <div className="card-label">Incident</div>
            <div className="incident-summary">
              <div>
                <strong>{scenario.incident.name}</strong> ({scenario.incident.type})
              </div>
              <div>POB: {scenario.incident.pob} | LKP: {scenario.incident.lkp_lat.toFixed(2)}, {scenario.incident.lkp_lon.toFixed(2)}</div>
            </div>
          </div>

          {/* Environment controls */}
          <div className="card-v5">
            <div className="card-label">Environment (Live)</div>
            <div className="slider-group">
              <label>
                Wind Speed: <strong>{wind_speed} kt</strong>
              </label>
              <input
                type="range"
                min="5"
                max="40"
                value={wind_speed}
                onChange={e => setWindSpeed(Number(e.target.value))}
                className="slider-v5"
              />
            </div>
            <div className="slider-group">
              <label>
                Wind Direction: <strong>{wind_direction}°</strong>
              </label>
              <input
                type="range"
                min="0"
                max="359"
                value={wind_direction}
                onChange={e => setWindDirection(Number(e.target.value))}
                className="slider-v5"
              />
            </div>
          </div>

          {/* Drift visualization */}
          <div className="card-v5">
            <div className="card-label">Drift & POC</div>
            <DriftMap scenario={scenario} poc={poc} />
            <div className="poc-calc">
              POC (Probability of Containment): <strong>{(poc * 100).toFixed(0)}%</strong>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="panel right-panel-v5">
          {/* Confidence focal point */}
          <div className="confidence-box">
            <div className="confidence-label">RECOMMENDATION CONFIDENCE</div>
            <div className={`confidence-value ${confidence_primary >= 90 ? 'green' : confidence_primary >= 70 ? 'yellow' : 'red'}`}>
              {confidence_primary}%
            </div>
          </div>

          {/* Primary allocation */}
          <AllocationCard
            alloc={primary_alloc}
            poc={poc}
            is_primary={true}
            scenario={scenario}
          />

          {/* Alternative allocation */}
          {alternative_alloc && (
            <AllocationCard
              alloc={alternative_alloc}
              poc={poc}
              is_primary={false}
              scenario={scenario}
            />
          )}

          {/* Override selector */}
          <div className="card-v5">
            <label htmlFor="asset-override">Override Asset:</label>
            <select
              id="asset-override"
              value={override_asset_id || ''}
              onChange={e => setOverrideAssetId(e.target.value || null)}
              className="select-v5"
            >
              <option value="">Auto-select</option>
              {SCENARIO.assets.map(a => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          {/* Actions */}
          <div className="button-group">
            <button className="btn btn-primary">ACCEPT PLAN</button>
            <button className="btn btn-secondary" onClick={() => setShowAudit(!show_audit)}>
              {show_audit ? 'HIDE' : 'SHOW'} AUDIT ({audit_log.length} events)
            </button>
          </div>

          {/* Audit trail */}
          {show_audit && <AuditTrail events={audit_log} />}
        </div>
      </div>

      {/* Footer */}
      <footer className="footer-v5">
        <span>Plan ID: PL-2026-05-01-001</span>
        <span>Last updated: 1430.7 hrs</span>
        <button className="btn btn-small">PRINT SORTIE</button>
      </footer>
    </div>
  )
}
