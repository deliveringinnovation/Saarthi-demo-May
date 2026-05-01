import React from 'react'

export default function AssetRankingTableV6({ allocations, selected_asset_id, onSelect }) {
  return (
    <div className="asset-ranking-v6">
      <div className="panel-header">ASSET CANDIDATES</div>

      <table className="ranking-table-v6">
        <thead>
          <tr>
            <th>RANK</th>
            <th>ASSET</th>
            <th>TYPE</th>
            <th>TRANSIT</th>
            <th>POD</th>
            <th>POS</th>
            <th>STATUS</th>
          </tr>
        </thead>
        <tbody>
          {allocations.map((alloc, idx) => {
            const is_selected = alloc.asset.id === selected_asset_id
            const is_eligible = alloc.status === 'ELIGIBLE'

            return (
              <tr
                key={alloc.asset.id}
                className={`${is_eligible ? 'eligible' : 'eliminated'} ${is_selected ? 'selected' : ''}`}
                onClick={() => is_eligible && onSelect(alloc.asset.id)}
              >
                <td className="rank">{idx + 1}</td>
                <td className="asset-name">{alloc.asset.name}</td>
                <td className="type">{alloc.asset.class}</td>
                <td className="transit">
                  {is_eligible ? `${alloc.transit_hours.toFixed(1)}h` : '—'}
                </td>
                <td className="pod">
                  {is_eligible ? `${(alloc.pod * 100).toFixed(0)}%` : '—'}
                </td>
                <td className="pos">
                  {is_eligible ? `${alloc.pos.toFixed(2)}` : '—'}
                </td>
                <td className="status-cell">
                  {is_eligible ? (
                    <span className="badge-eligible">✓</span>
                  ) : (
                    <span className="badge-eliminated" title={alloc.reason}>
                      ✗
                    </span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {allocations.filter(a => a.status === 'ELIMINATED').length > 0 && (
        <div className="constraint-notes">
          <strong>Eliminated Assets:</strong>
          {allocations
            .filter(a => a.status === 'ELIMINATED')
            .map(a => (
              <div key={a.asset.id} className="constraint-note">
                {a.asset.name}: {a.reason}
              </div>
            ))}
        </div>
      )}
    </div>
  )
}
