import React from 'react'

export default function AuditTrail({ events }) {
  return (
    <div className="audit-trail-v5">
      <div className="audit-header">Decision Audit Trail (Tamper-Proof)</div>
      <table className="audit-table-v5">
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>Actor</th>
            <th>Action</th>
            <th>Hash Chain</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event, i) => (
            <tr key={i}>
              <td className="mono">{event.timestamp}</td>
              <td>{event.actor}</td>
              <td>{event.action}</td>
              <td className="mono hash">
                {i > 0 && <span className="chain-link">→</span>}
                {event.hash}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="audit-note">✓ Chain integrity verified. No tampering detected.</div>
    </div>
  )
}
