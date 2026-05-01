export default function Scene1Opening() {
  return (
    <div className="scene">
      <h1>The Problem You Face</h1>
      <p style={{ fontSize: '16px', marginBottom: '32px', color: '#B8BDC4' }}>
        It's 1430 hours. Fishing trawler just radioed: engine fire, 18 souls on board, 45 nm southeast, drifting in cyclone conditions. You have 90 seconds to answer three questions.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginTop: '48px' }}>
        <div className="card">
          <div style={{ fontSize: '32px', color: '#7AC4D6', marginBottom: '12px' }}>❓</div>
          <div style={{ fontSize: '14px', fontWeight: '600' }}>Where will they be when I launch?</div>
        </div>

        <div className="card">
          <div style={{ fontSize: '32px', color: '#7AC4D6', marginBottom: '12px' }}>❓</div>
          <div style={{ fontSize: '14px', fontWeight: '600' }}>Which ship do I send first?</div>
        </div>

        <div className="card">
          <div style={{ fontSize: '32px', color: '#7AC4D6', marginBottom: '12px' }}>❓</div>
          <div style={{ fontSize: '14px', fontWeight: '600' }}>Can I justify this if someone dies?</div>
        </div>
      </div>

      <p style={{ marginTop: '48px', fontSize: '15px', color: '#A8B2BC', fontStyle: 'italic' }}>
        Without Saarthi, that's three separate tools. Without Saarthi, you're guessing.
      </p>
    </div>
  )
}
