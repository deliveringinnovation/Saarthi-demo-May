export default function Scene8Offline() {
  return (
    <div className="scene">
      <div className="alert-banner" style={{ background: '#E85A5A' }}>⚠ SHIP COMMS LOST | Last shore sync: 0235Z</div>

      <h2 style={{ marginTop: '32px' }}>What If Comms Die?</h2>

      <div style={{ marginTop: '24px' }}>
        <div className="card">
          <div style={{ color: '#7AC4D6', fontWeight: '600', marginBottom: '12px' }}>✓ Drift recalculates offline</div>
          <div style={{ fontSize: '13px', color: '#A8B2BC' }}>Cached weather + particle simulation, no internet required</div>
        </div>

        <div className="card">
          <div style={{ color: '#7AC4D6', fontWeight: '600', marginBottom: '12px' }}>✓ Allocation re-runs offline</div>
          <div style={{ fontSize: '13px', color: '#A8B2BC' }}>5000 binary variables, solves in &lt;1 second</div>
        </div>

        <div className="card">
          <div style={{ color: '#7AC4D6', fontWeight: '600', marginBottom: '12px' }}>✓ Sortie card updates offline</div>
          <div style={{ fontSize: '13px', color: '#A8B2BC' }}>Navigation, signals, fuel math recalculate locally</div>
        </div>

        <div className="card">
          <div style={{ color: '#7AC4D6', fontWeight: '600', marginBottom: '12px' }}>✓ Audit log keeps chaining hashes</div>
          <div style={{ fontSize: '13px', color: '#A8B2BC' }}>No internet needed. When comms restore, all logs sync to MRCC automatically</div>
        </div>
      </div>

      <div style={{ marginTop: '32px', padding: '24px', background: 'rgba(122, 196, 214, 0.08)', borderRadius: '6px', borderLeft: '3px solid #7AC4D6' }}>
        <div style={{ fontSize: '14px', color: '#E6E8EB', fontWeight: '600', marginBottom: '12px' }}>Cyclone took out your satellite link.</div>
        <div style={{ fontSize: '14px', color: '#E6E8EB', marginBottom: '12px' }}>RCC can't see you. Your helicopter is inbound to a drifting target.</div>
        <div style={{ fontSize: '14px', color: '#E6E8EB', marginBottom: '12px' }}>Saarthi doesn't care.</div>
        <div style={{ fontSize: '14px', color: '#E6E8EB' }}>Everything runs on the ship. Everything is encrypted. When comms return, the whole record syncs ashore.</div>
      </div>

      <div className="rationale" style={{ marginTop: '32px' }}>
        If the link dies, you're not flying blind. You have a tool that works offline. That's not a feature. That's mission-critical.
      </div>
    </div>
  )
}
