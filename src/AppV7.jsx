import React, { useState, useMemo } from 'react'
import MapV7 from './components/MapV7'
import { allocateMission, assignSupportingAssets } from './allocation'
import './styles-v7.css'

// ─── Scenario ─────────────────────────────────────────────────────────────────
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
  {
    id: 'kolkata',
    name: 'INS Kolkata',
    class: 'destroyer',
    position_lat: 8.45,
    position_lon: 71.98,
    speed_kt: 20,
    endurance_hours: 48,
    rescue_capacity: 500,
    status: 'ACTIVE',
    helicopters_onboard: 1,
  },
  {
    id: 'vikram',
    name: 'INS Vikram',
    class: 'frigate',
    position_lat: 7.95,
    position_lon: 73.45,
    speed_kt: 16,
    endurance_hours: 72,
    rescue_capacity: 1200,
    status: 'ACTIVE',
    helicopters_onboard: 2,
  },
  {
    id: 'dornier',
    name: 'Dornier 228',
    class: 'aircraft_maritime',
    position_lat: 9.21,
    position_lon: 71.1,
    speed_kt: 150,
    endurance_hours: 5,
    rescue_capacity: 0,
    status: 'ACTIVE',
    helicopters_onboard: 0,
  },
  {
    id: 'kamorta',
    name: 'INS Kamorta',
    class: 'corvette',
    position_lat: 7.65,
    position_lon: 72.15,
    speed_kt: 18,
    endurance_hours: 24,
    rescue_capacity: 200,
    status: 'MAINTENANCE',
    helicopters_onboard: 0,
  },
]

export default function AppV7() {
  const [theme, setTheme] = useState('day') // 'day' | 'night'
  const [active_incident_id, setActiveIncidentId] = useState('arpita')

  const active_incident = INCIDENTS.find((i) => i.id === active_incident_id)

  const scenario = { incident: active_incident, environment: ENVIRONMENT, assets: ASSETS }

  const allocation = useMemo(
    () => allocateMission(active_incident, ASSETS, scenario),
    [active_incident_id]
  )

  const support = allocation.primary
    ? assignSupportingAssets(allocation.primary.asset, active_incident)
    : { onboard: [], nearby: [] }

  return (
    <div className={`saarthi-v7 theme-${theme}`}>
      {/* ── HEADER ─────────────────────────────────────────────── */}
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
          <span className="incident-strip-meta">
            {active_incident.pob} POB · {active_incident.condition}
          </span>
          <span className="incident-strip-coords">
            {active_incident.lkp_lat.toFixed(2)}°N {active_incident.lkp_lon.toFixed(2)}°E
          </span>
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
          <div className={`conf-badge ${allocation.confidence?.toLowerCase()}`}>
            {allocation.confidence}
          </div>
        </div>
      </header>

      {/* ── MAP ────────────────────────────────────────────────── */}
      <div className="map-section">
        <MapV7
          incident={active_incident}
          assets={ASSETS}
          scenario={scenario}
          theme={theme}
        />

        {/* Map overlay: wind indicator */}
        <div className="map-overlay-wind">
          <div className="wind-arrow" style={{ transform: `rotate(${ENVIRONMENT.wind_direction_deg}deg)` }}>↑</div>
          <div className="wind-label">{ENVIRONMENT.wind_speed_kt} kt</div>
        </div>

        {/* Map overlay: legend */}
        <div className="map-overlay-legend">
          <span>● LKP</span>
          <span>⬤ Drift Cloud</span>
          <span>◎ Most Probable Position</span>
          <span>▲ Assets</span>
        </div>
      </div>

      {/* ── BOTTOM PANELS ──────────────────────────────────────── */}
      <div className="bottom-panels">

        {/* LEFT: Incidents */}
        <div className="panel-incidents">
          <div className="panel-label">INCIDENTS</div>
          {INCIDENTS.map((inc) => (
            <button
              key={inc.id}
              className={`incident-card ${inc.id === active_incident_id ? 'active' : ''} ${inc.severity.toLowerCase()}`}
              onClick={() => setActiveIncidentId(inc.id)}
            >
              <div className="inc-name">{inc.name}</div>
              <div className="inc-meta">{inc.pob} POB · {inc.type}</div>
              <div className="inc-status">{inc.condition}</div>
              <div className="inc-time">{inc.reported_at}</div>
            </button>
          ))}
        </div>

        {/* CENTER: Primary Recommendation */}
        <div className="panel-primary">
          <div className="panel-label">ALLOCATION RECOMMENDATION</div>

          {allocation.primary ? (
            <div className="primary-rec">
              <div className="rec-asset-name">{allocation.primary.asset.name}</div>
              <div className="rec-asset-type">{allocation.primary.asset.class}</div>

              <div className="rec-metrics">
                <div className="rec-metric">
                  <div className="rec-metric-label">ETA</div>
                  <div className="rec-metric-value">{allocation.primary.transit_hours.toFixed(1)} h</div>
                </div>
                <div className="rec-metric">
                  <div className="rec-metric-label">POD</div>
                  <div className="rec-metric-value">{(allocation.primary.pod * 100).toFixed(0)}%</div>
                </div>
                <div className="rec-metric highlight">
                  <div className="rec-metric-label">POS</div>
                  <div className="rec-metric-value">{(allocation.primary.pos * 100).toFixed(0)}%</div>
                </div>
              </div>

              <div className="rec-rationale">{allocation.primary.rationale}</div>

              {/* Factor bars */}
              {allocation.primary.factors && (
                <div className="rec-factors">
                  {Object.entries(allocation.primary.factors).map(([key, f]) => (
                    <div key={key} className="factor-row">
                      <div className="factor-name">{f.label}</div>
                      <div className="factor-track">
                        <div className="factor-fill" style={{ width: `${f.value * 100}%` }} />
                      </div>
                      <div className="factor-val">{(f.value * 100).toFixed(0)}%</div>
                    </div>
                  ))}
                </div>
              )}

              <div className="rec-actions">
                <button className="btn-dispatch">DISPATCH {allocation.primary.asset.name.toUpperCase()}</button>
                {allocation.alternative && (
                  <button className="btn-alt">
                    Alt: {allocation.alternative.asset.name} ({(allocation.alternative.pos * 100).toFixed(0)}% POS)
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="no-rec">No suitable assets available</div>
          )}
        </div>

        {/* RIGHT: Supporting Assets + Decision Log */}
        <div className="panel-support">
          <div className="panel-label">SUPPORTING ASSETS</div>

          {/* All assets ranked */}
          <div className="asset-list">
            {allocation.allocations.map((alloc, idx) => (
              <div
                key={alloc.asset.id}
                className={`asset-row ${alloc.status === 'ELIGIBLE' ? 'eligible' : 'eliminated'} ${idx === 0 && alloc.status === 'ELIGIBLE' ? 'primary' : ''}`}
              >
                <span className="asset-rank">{idx + 1}</span>
                <span className="asset-row-name">{alloc.asset.name}</span>
                <span className="asset-row-pos">
                  {alloc.status === 'ELIGIBLE' ? `${(alloc.pos * 100).toFixed(0)}%` : '✗'}
                </span>
                <span className="asset-row-reason">
                  {alloc.status === 'ELIMINATED' ? alloc.reason : `${alloc.transit_hours?.toFixed(1)}h`}
                </span>
              </div>
            ))}
          </div>

          {/* Onboard support */}
          {support.onboard.length > 0 && (
            <div className="support-section">
              <div className="support-title">ONBOARD SUPPORT</div>
              {support.onboard.map((s, i) => (
                <div key={i} className="support-item">
                  <span className="support-name">{s.name}</span>
                  <span className="support-detail">Ready {s.readiness_min} min · +{s.range_extension_nm} nm</span>
                </div>
              ))}
            </div>
          )}

          {/* Decision log */}
          <div className="decision-log-v7">
            <div className="support-title">DECISION LOG</div>
            <div className="log-line"><span className="log-t">1430:00</span> Incident reported</div>
            <div className="log-line"><span className="log-t">1430:07</span> Drift computed · POC {(allocation.poc * 100).toFixed(0)}%</div>
            <div className="log-line active-log"><span className="log-t">1430:12</span> Allocation: {allocation.primary?.asset?.name} · {allocation.confidence}</div>
          </div>
        </div>
      </div>

      {/* ── FOOTER ─────────────────────────────────────────────── */}
      <footer className="footer-v7">
        <span>Plan ID: PL-2026-05-02-001</span>
        <span>Sea State: {ENVIRONMENT.sea_state} · Wind: {ENVIRONMENT.wind_speed_kt} kt @ {ENVIRONMENT.wind_direction_deg}°</span>
        <button className="btn-print-v7">PRINT OPORD</button>
      </footer>
    </div>
  )
}
