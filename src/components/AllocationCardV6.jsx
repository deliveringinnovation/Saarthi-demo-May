import React, { useState } from 'react'

export default function AllocationCardV6({
  allocation,
  alternative,
  is_primary,
  scenario,
}) {
  const [show_details, setShowDetails] = useState(is_primary)

  if (!allocation) return null

  const asset = allocation.asset
  const transit_h = allocation.transit_hours.toFixed(1)
  const pod_pct = (allocation.pod * 100).toFixed(0)
  const pos = allocation.pos.toFixed(2)
  const factors = allocation.factors

  const regret =
    alternative && allocation.pos > alternative.pos
      ? (allocation.pos - alternative.pos).toFixed(3)
      : null

  return (
    <div
      className={`allocation-card-v6 ${is_primary ? 'primary' : 'alternative'} ${
        allocation.status === 'ELIMINATED' ? 'eliminated' : ''
      }`}
    >
      {/* Header */}
      <div className="card-header">
        {is_primary ? 'PRIMARY RECOMMENDATION' : 'ALTERNATIVE OPTION'}
        {is_primary && <span className="badge">Rank 1</span>}
      </div>

      {/* Asset identity */}
      <div className="asset-identity">
        <div className="asset-name">{asset.name}</div>
        <div className="asset-type">{asset.class}</div>
      </div>

      {/* Key metrics */}
      <div className="metrics-row">
        <div className="metric-box">
          <div className="metric-label">TRANSIT</div>
          <div className="metric-value">{transit_h} h</div>
        </div>
        <div className="metric-box">
          <div className="metric-label">POD</div>
          <div className="metric-value">{pod_pct}%</div>
        </div>
        <div className="metric-box">
          <div className="metric-label">POS</div>
          <div className="metric-value">{pos}</div>
        </div>
      </div>

      {/* Rationale */}
      <div className="rationale">
        <strong>RATIONALE:</strong> {allocation.rationale || 'Unable to allocate'}
      </div>

      {/* Constraint check (if primary) */}
      {is_primary && allocation.status === 'ELIGIBLE' && (
        <div className="constraint-check">
          <span className="check-item">✓ Can reach in time</span>
          <span className="check-item">✓ Rescue capacity adequate</span>
          <span className="check-item">✓ Operational</span>
        </div>
      )}

      {/* Eliminated reason */}
      {allocation.status === 'ELIMINATED' && (
        <div className="eliminated-reason">
          ✗ {allocation.reason}
        </div>
      )}

      {/* Factor breakdown (collapsible) */}
      {allocation.status === 'ELIGIBLE' && (
        <div className="factor-breakdown">
          <button
            className="breakdown-toggle"
            onClick={() => setShowDetails(!show_details)}
          >
            {show_details ? '▼' : '▶'} Show Calculation
          </button>

          {show_details && factors && (
            <div className="factors-detail">
              <div className="factor-item">
                <div className="factor-label">
                  TRANSIT URGENCY
                  <span className="factor-pct">{(factors.transit_urgency.value * 100).toFixed(0)}%</span>
                </div>
                <div className="factor-bar">
                  <div
                    className="factor-bar-fill"
                    style={{ width: `${factors.transit_urgency.value * 100}%` }}
                  />
                </div>
                <div className="factor-desc">{factors.transit_urgency.description}</div>
              </div>

              <div className="factor-item">
                <div className="factor-label">
                  CAPABILITY
                  <span className="factor-pct">{(factors.capability.value * 100).toFixed(0)}%</span>
                </div>
                <div className="factor-bar">
                  <div
                    className="factor-bar-fill"
                    style={{ width: `${factors.capability.value * 100}%` }}
                  />
                </div>
                <div className="factor-desc">{factors.capability.description}</div>
              </div>

              <div className="factor-item">
                <div className="factor-label">
                  ENDURANCE MARGIN
                  <span className="factor-pct">{(factors.endurance_margin.value * 100).toFixed(0)}%</span>
                </div>
                <div className="factor-bar">
                  <div
                    className="factor-bar-fill"
                    style={{ width: `${factors.endurance_margin.value * 100}%` }}
                  />
                </div>
                <div className="factor-desc">{factors.endurance_margin.description}</div>
              </div>

              <div className="factor-item">
                <div className="factor-label">
                  PROXIMITY
                  <span className="factor-pct">{(factors.proximity.value * 100).toFixed(0)}%</span>
                </div>
                <div className="factor-bar">
                  <div
                    className="factor-bar-fill"
                    style={{ width: `${factors.proximity.value * 100}%` }}
                  />
                </div>
                <div className="factor-desc">{factors.proximity.description}</div>
              </div>

              <div className="factor-summary">
                <div className="summary-row">
                  <span>POD (Weighted):</span>
                  <strong>{pod_pct}%</strong>
                </div>
                <div className="summary-row">
                  <span>POC (Drift):</span>
                  <strong>{(allocation.poc * 100).toFixed(0)}%</strong>
                </div>
                <div className="summary-row separator">
                  <span>POS (Final):</span>
                  <strong>{pos} ({(allocation.pos * 100).toFixed(0)}%)</strong>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Regret analysis (for alternative) */}
      {!is_primary && alternative && regret && (
        <div className="regret-analysis">
          <strong>REGRET:</strong> Choosing this over PRIMARY loses {(regret * 100).toFixed(0)}% POS
        </div>
      )}

      {/* Actions */}
      {allocation.status === 'ELIGIBLE' && (
        <div className="card-actions">
          {is_primary && (
            <>
              <button className="btn-send">SEND {asset.name.toUpperCase()}</button>
              <button className="btn-override">OVERRIDE</button>
            </>
          )}
          {!is_primary && (
            <>
              <button className="btn-send-alt">SEND AS BACKUP</button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
