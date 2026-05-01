export default function Scene7AuditTrail() {
  return (
    <div className="scene">
      <h2>Audit Trail — Tamper-Evident Merkle Chain</h2>

      <table className="audit-table">
        <thead>
          <tr>
            <th>TIME</th>
            <th>ACTOR</th>
            <th>ACTION</th>
            <th>HASH</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1430Z</td>
            <td>SYSTEM</td>
            <td>DISTRESS_ALERT</td>
            <td><span className="hash">GENESIS</span></td>
          </tr>
          <tr>
            <td>1431Z</td>
            <td>SYSTEM</td>
            <td>DRIFT_CALCULATED</td>
            <td><span className="hash">HASH_001</span> <span className="chain-link">←</span></td>
          </tr>
          <tr>
            <td>1432Z</td>
            <td>SYSTEM</td>
            <td>ALLOCATION_OPTIMIZED</td>
            <td><span className="hash">HASH_002</span> <span className="chain-link">←</span></td>
          </tr>
          <tr>
            <td>1433Z</td>
            <td>SYSTEM</td>
            <td>SORTIE_CARD_GENERATED</td>
            <td><span className="hash">HASH_003</span> <span className="chain-link">←</span></td>
          </tr>
          <tr>
            <td>1434Z</td>
            <td>CO_RAMESH</td>
            <td>PLAN_REVIEWED</td>
            <td><span className="hash">HASH_004</span> <span className="chain-link">←</span></td>
          </tr>
          <tr>
            <td>1435Z</td>
            <td>SYSTEM</td>
            <td>PLAN_BROADCAST</td>
            <td><span className="hash">HASH_005</span> <span className="chain-link">←</span></td>
          </tr>
        </tbody>
      </table>

      <div style={{ marginTop: '24px', padding: '16px', background: 'rgba(68, 221, 153, 0.05)', borderLeft: '2px solid #44DD99', borderRadius: '4px' }}>
        <div style={{ fontSize: '12px', color: '#E6E8EB', fontWeight: '600', marginBottom: '8px' }}>✓ INTEGRITY CHECK: All hashes chain correctly</div>
        <div style={{ fontSize: '12px', color: '#A8B2BC' }}>
          Can you tamper with any decision? <span style={{ color: '#E85A5A' }}>NO.</span><br/>
          Can you prove you made this decision? <span style={{ color: '#44DD99' }}>YES.</span>
        </div>
      </div>

      <div className="rationale" style={{ marginTop: '32px' }}>
        If someone sues you, you print this. Every decision is logged. Every hash chains. You're not relying on memory or radio logs. This is the evidence.
      </div>
    </div>
  )
}
