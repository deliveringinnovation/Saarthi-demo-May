import React, { useState, useMemo } from 'react'
import { allocateMission } from './allocation'
import AssetRankingTableV6 from './components/AssetRankingTableV6'
import TacticalMapV6 from './components/TacticalMapV6'
import AllocationCardV6 from './components/AllocationCardV6'
import SupportingPlatformsV6 from './components/SupportingPlatformsV6'
import './styles-v6.css'

// Hardcoded scenario data
const SCENARIO = {
  incident: {
    name: 'Arpita',
    type: 'Fishing Trawler',
    pob: 18,
    lkp_lat: 8.123,
    lkp_lon: 72.456,
    time_hours_ago: 0.5,
    condition: 'Engine fire, drifting',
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
      class: 'destroyer',
      position_lat: 8.234,
      position_lon: 72.123,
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
      position_lat: 8.456,
      position_lon: 72.789,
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
      position_lat: 9.012,
      position_lon: 71.234,
      speed_kt: 150,
      endurance_hours: 5,
      rescue_capacity: 0,
      status: 'ACTIVE',
      helicopters_onboard: 0,
    },
    {
      id: 'corvette',
      name: 'INS Kamorta',
      class: 'corvette',
      position_lat: 7.89,
      position_lon: 72.3,
      speed_kt: 18,
      endurance_hours: 24,
      rescue_capacity: 200,
      status: 'MAINTENANCE',
      helicopters_onboard: 0,
    },
  ],
}

export default function AppV6() {
  const [selected_asset_id, setSelectedAssetId] = useState('kolkata')

  // Allocation calculation
  const { poc, allocations, primary, alternative, confidence } = useMemo(
    () => allocateMission(SCENARIO.incident, SCENARIO.assets, SCENARIO.environment),
    [SCENARIO.environment.wind_speed_kt, SCENARIO.environment.wind_direction_deg]
  )

  const selected_primary = allocations[0]?.status === 'ELIGIBLE' ? allocations[0] : null

  return (
    <div className="saarthi-v6-container">
      {/* HEADER */}
      <header className="header-v6">
        <div className="incident-header">
          <span className="incident-name">{SCENARIO.incident.name}</span>
          <span className="incident-meta">
            {SCENARIO.incident.type} | {SCENARIO.incident.pob} POB | {SCENARIO.incident.condition}
          </span>
          <span className="lkp-coords">
            LKP {SCENARIO.incident.lkp_lat.toFixed(2)}°N {SCENARIO.incident.lkp_lon.toFixed(2)}°E
          </span>
        </div>
        <div className="header-time">1430 hrs</div>
        <div className={`confidence-indicator ${confidence.toLowerCase()}`}>
          {confidence}
        </div>
      </header>

      {/* MAIN 4-PANEL GRID */}
      <div className="main-grid-v6">
        {/* LEFT PANEL: Asset Ranking */}
        <div className="panel left-panel-v6">
          <AssetRankingTableV6
            allocations={allocations}
            selected_asset_id={selected_asset_id}
            onSelect={setSelectedAssetId}
          />
        </div>

        {/* CENTER PANEL: Tactical Map */}
        <div className="panel center-panel-v6">
          <TacticalMapV6
            incident={SCENARIO.incident}
            assets={SCENARIO.assets}
            scenario={SCENARIO}
            selected_asset_id={selected_asset_id}
            poc={poc}
          />
        </div>

        {/* RIGHT PANEL: Allocation Cards */}
        <div className="panel right-panel-v6">
          <div className="cards-container">
            {selected_primary && (
              <AllocationCardV6
                allocation={selected_primary}
                alternative={alternative}
                is_primary={true}
                scenario={SCENARIO}
              />
            )}

            {alternative && (
              <AllocationCardV6
                allocation={alternative}
                alternative={selected_primary}
                is_primary={false}
                scenario={SCENARIO}
              />
            )}

            {!selected_primary && (
              <div className="no-allocation">
                <strong>No suitable assets available</strong>
                <p>All assets have failed constraint checks.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM PANEL: Supporting Assets */}
      {selected_primary && (
        <div className="panel bottom-panel-v6">
          <SupportingPlatformsV6
            primary_asset={selected_primary.asset}
            incident={SCENARIO.incident}
            allocations={allocations}
          />
        </div>
      )}

      {/* FOOTER */}
      <footer className="footer-v6">
        <span>Plan ID: PL-2026-05-01-001</span>
        <span>Confidence: {confidence}</span>
        <button className="btn-print">PRINT OPORD</button>
      </footer>
    </div>
  )
}
