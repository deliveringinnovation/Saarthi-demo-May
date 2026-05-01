import React from 'react'

export default function AllocationCard({ alloc, poc, is_primary, scenario }) {
  const distance_nm = Math.sqrt(
    Math.pow(scenario.incident.lkp_lat - alloc.asset.position_lat, 2) +
      Math.pow(scenario.incident.lkp_lon - alloc.asset.position_lon, 2)
  ) * 60
  const eta_hours = distance_nm / alloc.asset.speed_kt
  const pos = (poc * alloc.pod).toFixed(2)

  const rationale =
    alloc.asset.rescue_capacity === 0
      ? `${alloc.asset.name} can locate target in ${eta_hours.toFixed(1)}h with POD ${(alloc.pod * 100).toFixed(0)}%. Search only.`
      : `${alloc.asset.name} reaches target in ${eta_hours.toFixed(1)}h with ${(alloc.pod * 100).toFixed(0)}% POD. Capacity: ${alloc.asset.rescue_capacity} POB.`

  return (
    <div className={`allocation-card-v5 ${is_primary ? 'primary' : 'alternative'}`}>
      <div className="allocation-header">
        {is_primary ? 'PRIMARY RECOMMENDATION' : 'ALTERNATIVE'}
      </div>

      <div className="asset-identity">
        <div className="asset-name">{alloc.asset.name}</div>
        <div className="asset-type">{alloc.asset.type}</div>
      </div>

      <div className="metric-row">
        <div className="metric">
          <div className="metric-label">ETA</div>
          <div className="metric-value">{eta_hours.toFixed(1)}h</div>
        </div>
        <div className="metric">
          <div className="metric-label">POD</div>
          <div className="metric-value">{(alloc.pod * 100).toFixed(0)}%</div>
        </div>
        <div className="metric">
          <div className="metric-label">POS</div>
          <div className="metric-value">{pos}</div>
        </div>
      </div>

      <div className="rationale">
        <strong>Why?</strong> {rationale}
      </div>

      {!is_primary && alloc.pod > 0 && (
        <div className="regret-note">
          Regret: {((pos - 0.78) * 100).toFixed(1)}% lower POS vs PRIMARY
        </div>
      )}
    </div>
  )
}
