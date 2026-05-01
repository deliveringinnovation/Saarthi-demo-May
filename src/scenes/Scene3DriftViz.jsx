export default function Scene3DriftViz() {
  return (
    <div className="scene">
      <h2>Drift Visualization — The Differentiator</h2>
      
      <div style={{ background: '#12161C', padding: '32px', borderRadius: '8px', marginBottom: '24px', border: '1px solid #1A1F26' }}>
        <div style={{ textAlign: 'center', color: '#6E7882', fontFamily: 'JetBrains Mono', fontSize: '12px', marginBottom: '32px' }}>
          MAP PLACEHOLDER — Time Horizons: T+1h (8 nm²) | T+3h (24 nm²) | T+6h (72 nm²)
        </div>
      </div>

      <div className="card">
        <div style={{ fontFamily: 'JetBrains Mono', fontSize: '10px', color: '#A8B2BC', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Leeway Model</div>
        <div style={{ fontSize: '13px', color: '#E6E8EB', lineHeight: '1.8' }}>
          <div>OBJECT: Capsized trawler</div>
          <div>Windage: 3.0% of wind speed</div>
          <div>Divergence: ±17° (left or right of downwind)</div>
          <div>Current shear adds 2.5° jib effect</div>
          <div style={{ marginTop: '8px', color: '#7AC4D6', fontWeight: '600' }}>→ Search area inflates 2.4x vs. static datum</div>
        </div>
      </div>

      <div className="rationale">
        95% POC (Probability of Containment) at T+3h. Current shear creates bimodal distribution. Math is transparent. You could explain this to a board.
      </div>
    </div>
  )
}
