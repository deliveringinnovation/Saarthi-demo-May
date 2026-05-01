export default function Scene2AlertLands() {
  return (
    <div className="scene">
      <div className="alert-banner">DISTRESS ALERT — Fishing trawler "Arpita" | 18 POB | Engine fire</div>
      
      <div className="card">
        <div style={{ fontFamily: 'JetBrains Mono', fontSize: '11px', color: '#A8B2BC', marginBottom: '12px' }}>
          LKP: 10.2°N 73.8°E | T+2m from distress call
        </div>
        <div style={{ fontFamily: 'JetBrains Mono', fontSize: '11px', color: '#A8B2BC' }}>
          Weather: 35kt winds, Cyclone Ockhi, visibility 2nm
        </div>
      </div>

      <div style={{ marginTop: '32px', padding: '20px', background: 'rgba(122, 196, 214, 0.05)', borderLeft: '3px solid #7AC4D6', borderRadius: '4px' }}>
        <div style={{ color: '#6E7882', fontSize: '11px', marginBottom: '8px' }}>CALCULATING...</div>
        <div style={{ fontSize: '14px', color: '#E6E8EB' }}>
          Drift engine running • 5000 particles • Allen-Plourde leeway for capsized trawler…
        </div>
      </div>
    </div>
  )
}
