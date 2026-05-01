export default function Scene4Allocation() {
  return (
    <div className="scene">
      <h2>Which Asset First? — Allocation</h2>

      <div className="card primary">
        <div style={{ fontSize: '10px', color: '#E8A663', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>● PRIMARY RECOMMENDATION</div>
        
        <div style={{ fontSize: '18px', fontWeight: '600', color: '#E6E8EB', marginBottom: '8px' }}>INS KOLKATA (Destroyer)</div>
        <div style={{ fontSize: '12px', color: '#A8B2BC', marginBottom: '16px' }}>→ Fishing trawler (18 POB, engine fire)</div>

        <div className="metric-trio">
          <div className="metric">
            <span className="metric-label">ETA</span>
            <span className="metric-value">2.1h</span>
          </div>
          <div className="metric">
            <span className="metric-label">POD</span>
            <span className="metric-value">84%</span>
          </div>
          <div className="metric">
            <span className="metric-label">POS</span>
            <span className="metric-value">0.78</span>
          </div>
        </div>

        <div className="rationale">
          Kolkata carries SAR-trained MEDEVAC crew + helicopter. 18 POB = rescue, not search. ETA 2.1h less than survival window 4h. Fastest heavy-lift asset with medical capability.
        </div>
      </div>

      <div className="card alt">
        <div style={{ fontSize: '10px', color: '#6E7882', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>◇ ALTERNATIVE</div>
        <div style={{ fontSize: '14px', fontWeight: '600', color: '#E6E8EB', marginBottom: '8px' }}>INS Vikramaditya (Carrier)</div>
        <div style={{ fontSize: '12px', color: '#A8B2BC' }}>ETA +0.8h, POD +2% → POS -0.04 (Overkill for single incident. Hold in reserve for next distress.)</div>
      </div>

      <div className="rationale" style={{ marginTop: '24px' }}>
        The system shows you the math. Vikram improves raw POS by 1%, but commits a carrier for a single trawler. That 2-minute override decision delay costs 0.4% in urgency. Baseline is optimal. You're not blindly trusting AI — you're reading the tradeoff.
      </div>
    </div>
  )
}
