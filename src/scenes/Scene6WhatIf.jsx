export default function Scene6WhatIf() {
  return (
    <div className="scene">
      <h2>The What-If — Show Them Decision Confidence</h2>

      <div style={{ marginBottom: '32px' }}>
        <p style={{ color: '#A8B2BC', marginBottom: '16px' }}>What if you override and send Vikram instead of Kolkata?</p>
      </div>

      <div className="grid-2col">
        <div>
          <div className="column-header">BASELINE (Current Rec)</div>
          <div style={{ fontSize: '13px', lineHeight: '1.8' }}>
            <div style={{ marginBottom: '12px' }}>Kolkata → Trawler <span style={{ color: '#7AC4D6' }}>94%</span></div>
            <div style={{ marginBottom: '12px' }}>INS Teg (available)</div>
            <div style={{ marginBottom: '12px' }}>ICGS Samrat (available)</div>
            <div style={{ color: '#7AC4D6', fontWeight: '600', marginTop: '16px' }}>Overall POS: 0.78</div>
            <div style={{ color: '#44DD99', fontSize: '12px', marginTop: '8px' }}>Regret: 0 (optimal)</div>
          </div>
        </div>

        <div>
          <div className="column-header">IF YOU OVERRIDE</div>
          <div style={{ fontSize: '13px', lineHeight: '1.8' }}>
            <div style={{ marginBottom: '12px' }}>Vikram → Trawler <span style={{ color: '#E8A663' }}>92%</span></div>
            <div style={{ marginBottom: '12px' }}>Kolkata (now available)</div>
            <div style={{ marginBottom: '12px' }}>ICGS Samrat (available)</div>
            <div style={{ color: '#7AC4D6', fontWeight: '600', marginTop: '16px' }}>Overall POS: 0.79</div>
            <div style={{ color: '#E8A663', fontSize: '12px', marginTop: '8px' }}>Regret: +0.04h (decision lag)</div>
          </div>
        </div>
      </div>

      <div className="rationale" style={{ marginTop: '32px' }}>
        Vikram improves raw POS by 1%, but commits a carrier for a single trawler. That 2-minute override decision delay costs 0.4% in urgency. Baseline is optimal. <span style={{ color: '#7AC4D6', fontWeight: '600' }}>Confidence: 94% vs 92%</span>
      </div>

      <div style={{ marginTop: '24px', padding: '16px', background: 'rgba(232, 166, 99, 0.05)', borderLeft: '2px solid #E8A663', borderRadius: '4px' }}>
        <div style={{ fontSize: '12px', color: '#E6E8EB' }}>
          The system shows you the math. If you override, you own the decision. You can see the tradeoff. You're not blindly trusting AI.
        </div>
      </div>
    </div>
  )
}
