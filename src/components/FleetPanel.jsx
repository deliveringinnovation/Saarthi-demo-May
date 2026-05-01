import React, { useState } from 'react'

// Fleet hierarchy with parent + child platforms by domain
const FLEET = {
  air: [
    {
      id: 'dornier',
      name: 'Dornier 228',
      class: 'Maritime Patrol Aircraft',
      base: 'Cochin NAS',
      status: 'ACTIVE',
      readiness_min: 45,
      children: [],
    },
    {
      id: 'p8i',
      name: 'P-8I Poseidon',
      class: 'Long-Range MPA',
      base: 'Arakkonam',
      status: 'STANDBY',
      readiness_min: 90,
      children: [],
    },
  ],
  surface: [
    {
      id: 'kolkata',
      name: 'INS Kolkata',
      class: 'Guided-Missile Destroyer',
      status: 'ACTIVE',
      eta_h: 1.7,
      children: [
        { id: 'kol-helo', name: 'SeaKing Mk42B', class: 'ASW Helicopter', readiness_min: 5, range_nm: 150 },
        { id: 'kol-rhib', name: 'Sea Boat (RHIB)', class: 'Inflatable Rescue', readiness_min: 3, range_nm: 25 },
      ],
    },
    {
      id: 'vikram',
      name: 'INS Vikram',
      class: 'Amphibious Assault',
      status: 'ACTIVE',
      eta_h: 3.7,
      children: [
        { id: 'vik-helo1', name: 'SeaKing #1', class: 'SAR Helicopter', readiness_min: 5, range_nm: 150 },
        { id: 'vik-helo2', name: 'SeaKing #2', class: 'SAR Helicopter', readiness_min: 8, range_nm: 150 },
        { id: 'vik-chetak', name: 'Chetak', class: 'Light Helicopter', readiness_min: 10, range_nm: 90 },
        { id: 'vik-lcvp', name: 'LCVP', class: 'Landing Craft', readiness_min: 15, range_nm: 60 },
      ],
    },
    {
      id: 'kamorta',
      name: 'INS Kamorta',
      class: 'ASW Corvette',
      status: 'MAINTENANCE',
      eta_h: null,
      children: [],
    },
  ],
  subsurface: [],
}

function PlatformRow({ platform, is_parent, expanded, onToggle, allocations }) {
  const alloc = allocations.find((a) => a.asset.id === platform.id)
  const is_eligible = alloc?.status === 'ELIGIBLE'
  const is_primary = is_parent && alloc && allocations[0]?.asset?.id === platform.id

  return (
    <div className={`fleet-row ${is_parent ? 'parent' : 'child'} ${is_primary ? 'primary' : ''} ${platform.status === 'MAINTENANCE' ? 'down' : ''}`}>
      {is_parent && platform.children?.length > 0 ? (
        <button className="expand-btn" onClick={onToggle}>{expanded ? '▼' : '▶'}</button>
      ) : (
        <span className="expand-spacer">{is_parent ? '·' : '└'}</span>
      )}

      <div className="fleet-platform">
        <div className="platform-name">{platform.name}</div>
        <div className="platform-class">{platform.class}</div>
      </div>

      <div className="platform-meta">
        {platform.status === 'MAINTENANCE' ? (
          <span className="status-down">MAINT</span>
        ) : platform.status === 'STANDBY' ? (
          <span className="status-standby">STANDBY · {platform.readiness_min}m</span>
        ) : platform.eta_h ? (
          <span className="status-active">{is_eligible ? `ETA ${platform.eta_h.toFixed(1)}h` : 'ACTIVE'}</span>
        ) : platform.readiness_min ? (
          <span className="status-active">READY {platform.readiness_min}m</span>
        ) : (
          <span className="status-active">READY</span>
        )}
      </div>

      {is_parent && alloc && (
        <div className="platform-pos">
          {is_eligible ? (
            <span className={`pos-pill ${is_primary ? 'pos-primary' : ''}`}>{(alloc.pos * 100).toFixed(0)}%</span>
          ) : (
            <span className="pos-pill pos-elim" title={alloc.reason}>✗</span>
          )}
        </div>
      )}
    </div>
  )
}

export default function FleetPanel({ allocations }) {
  const [expanded, setExpanded] = useState({ kolkata: true, vikram: false })

  const toggle = (id) => setExpanded((e) => ({ ...e, [id]: !e[id] }))

  const renderDomain = (label, units) => (
    <div className="fleet-domain">
      <div className="domain-label">
        {label} <span className="domain-count">· {units.length}</span>
      </div>
      <div className="domain-units">
        {units.length === 0 ? (
          <div className="domain-empty">No platforms in this domain</div>
        ) : (
          units.map((u) => (
            <React.Fragment key={u.id}>
              <PlatformRow platform={u} is_parent expanded={expanded[u.id]} onToggle={() => toggle(u.id)} allocations={allocations} />
              {expanded[u.id] && u.children?.map((c) => (
                <PlatformRow key={c.id} platform={c} is_parent={false} allocations={allocations} />
              ))}
            </React.Fragment>
          ))
        )}
      </div>
    </div>
  )

  return (
    <div className="fleet-panel">
      <div className="fleet-header">
        <span className="fleet-title">FLEET STATUS</span>
        <span className="fleet-summary">
          {allocations.filter((a) => a.status === 'ELIGIBLE').length} eligible · {allocations.filter((a) => a.status === 'ELIMINATED').length} unavailable
        </span>
      </div>
      <div className="fleet-domains">
        {renderDomain('AIR', FLEET.air)}
        {renderDomain('SURFACE', FLEET.surface)}
        {renderDomain('SUB-SURFACE', FLEET.subsurface)}
      </div>
    </div>
  )
}
