export default function Scene9Alternatives() {
  return (
    <div className="scene">
      <h2>Why Not SAROPS? Why Not Hire More RCC Staff?</h2>

      <table className="audit-table" style={{ marginTop: '32px' }}>
        <thead>
          <tr>
            <th>METRIC</th>
            <th>SAROPS (NOAA/USCG)</th>
            <th>SAARTHI</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Cost</td>
            <td>US$2M+ licensing/year</td>
            <td>INR 50L (≈ US$60K) one-time</td>
          </tr>
          <tr>
            <td>Deployment</td>
            <td>Tied to ArcGIS, shore-side RCC only</td>
            <td>Runs on any Linux/Docker, ship-native</td>
          </tr>
          <tr>
            <td>Offline</td>
            <td>No</td>
            <td>Yes</td>
          </tr>
          <tr>
            <td>Audit trail</td>
            <td>Partial</td>
            <td>Merkle-chained, tamper-evident</td>
          </tr>
          <tr>
            <td>Training</td>
            <td>6 weeks</td>
            <td>2 hours (demo + manual)</td>
          </tr>
          <tr>
            <td>Crew per ship</td>
            <td>+3 staff (shore RCC liaison)</td>
            <td>+0 (replaces 1 RCC liaison)</td>
          </tr>
          <tr>
            <td>Rotations</td>
            <td>Manual math, radio back-and-forth</td>
            <td>Auto-computed, crew executes</td>
          </tr>
        </tbody>
      </table>

      <div style={{ marginTop: '48px', padding: '24px', background: 'rgba(122, 196, 214, 0.08)', borderRadius: '6px', borderLeft: '3px solid #7AC4D6' }}>
        <div style={{ fontSize: '14px', color: '#E6E8EB', lineHeight: '1.8' }}>
          <div style={{ marginBottom: '12px' }}>SAROPS works. But it's on shore. You need a shore RCC. You need satellite link. You need 6-week training. You need a US$2M contract.</div>
          <div>Saarthi is cheaper, faster, ship-native, offline-first. One tablet on your bridge. Works in cyclone. Works when comms fail. Your crew prints the sortie card in 30 seconds.</div>
        </div>
      </div>
    </div>
  )
}
