import React from 'react'
import { assignSupportingAssets } from '../allocation'

export default function SupportingPlatformsV6({ primary_asset, incident, allocations }) {
  if (!primary_asset) return null

  const support = assignSupportingAssets(primary_asset, incident)

  return (
    <div className="supporting-platforms-v6">
      <div className="panel-header">ASSET DEPLOYMENT STRATEGY</div>

      <div className="strategy-tree">
        {/* Primary asset */}
        <div className="tree-node primary-node">
          <div className="node-header">
            <span className="node-status">⬤ DISPATCHED</span>
            <strong>{primary_asset.name}</strong>
            <span className="node-role">Primary SAR Asset</span>
          </div>

          {/* Onboard assets */}
          {support.onboard.length > 0 && (
            <div className="tree-children">
              {support.onboard.map((asset, idx) => (
                <div key={idx} className="tree-node secondary-node">
                  <div className="node-header">
                    <span className="node-type">{asset.type}</span>
                    <strong>{asset.name}</strong>
                  </div>
                  <div className="node-details">
                    <span className="detail-item">
                      Readiness: <strong>{asset.readiness_min} min</strong>
                    </span>
                    <span className="detail-item">
                      Range: <strong>+{asset.range_extension_nm} nm</strong>
                    </span>
                    <span className="detail-item">
                      Capability: {asset.capability}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Coordination assets */}
          {support.nearby.length > 0 && (
            <div className="tree-children">
              <div className="tree-node tertiary-node">
                <div className="node-header">
                  <span className="node-type">Coordination</span>
                </div>

                {support.nearby.map((asset, idx) => (
                  <div key={idx} className="coordination-asset">
                    <strong>{asset.name}</strong>
                    <span className="asset-detail">{asset.base}</span>
                    <span className="asset-detail">
                      Dispatch: <strong>{asset.dispatch_delay_min} min</strong>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Decision Log */}
      <div className="decision-log">
        <div className="log-header">DECISION LOG</div>
        <div className="log-entries">
          <div className="log-entry">
            <span className="log-time">1430:00</span>
            <span className="log-action">Incident reported: {incident.name}</span>
          </div>
          <div className="log-entry">
            <span className="log-time">1430:07</span>
            <span className="log-action">Allocation complete</span>
          </div>
          <div className="log-entry highlight">
            <span className="log-time">1430:15</span>
            <span className="log-action">
              ► DISPATCH {primary_asset.name.toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
