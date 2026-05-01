import React, { useMemo } from 'react'

export default function DriftMap({ scenario, poc }) {
  // Simplified drift visualization: SVG with drift cone
  const target = scenario.incident
  const env = scenario.environment

  // Drift cone center (where they'll be)
  const drift_hours = 2
  const drift_distance_nm = env.wind_speed_kt * drift_hours * 0.8 // Simplified drift

  // Wind-based drift direction
  const drift_angle = (env.wind_direction_deg + 180) % 360

  // Convert to SVG coordinates (map center at 400,300)
  const scale = 2 // pixels per nm
  const center_x = 400
  const center_y = 300

  // Drift cone (uncertainty ellipse)
  const cone_x = center_x + Math.cos((drift_angle * Math.PI) / 180) * drift_distance_nm * scale
  const cone_y = center_y + Math.sin((drift_angle * Math.PI) / 180) * drift_distance_nm * scale
  const cone_width = 60 + env.wind_speed_kt * 2
  const cone_height = 100 + env.wind_speed_kt * 3

  // Asset positions (normalized)
  const assets = scenario.assets.slice(0, 2).map((a, i) => ({
    ...a,
    x: 100 + i * 200,
    y: 450,
  }))

  return (
    <svg className="drift-map-v5" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
      {/* Grid background */}
      <defs>
        <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
          <path
            d="M 50 0 L 0 0 0 50"
            fill="none"
            stroke="rgba(122, 196, 214, 0.1)"
            strokeWidth="0.5"
          />
        </pattern>
      </defs>
      <rect width="800" height="600" fill="#0b0e12" />
      <rect width="800" height="600" fill="url(#grid)" />

      {/* Last Known Position (LKP) */}
      <circle cx={center_x} cy={center_y} r="8" fill="#7AC4D6" opacity="0.8" />
      <text x={center_x + 15} y={center_y - 5} className="map-label">
        LKP
      </text>

      {/* Drift cone (search area) */}
      <ellipse
        cx={cone_x}
        cy={cone_y}
        rx={cone_width}
        ry={cone_height}
        fill="rgba(122, 196, 214, 0.2)"
        stroke="#7AC4D6"
        strokeWidth="2"
        strokeDasharray="5,5"
      />
      <text x={cone_x} y={cone_y + 5} textAnchor="middle" className="map-label">
        Drift Cone
      </text>

      {/* Asset positions */}
      {assets.map((a, i) => (
        <g key={a.id}>
          <rect
            x={a.x - 15}
            y={a.y - 10}
            width="30"
            height="20"
            fill="#12161C"
            stroke="#A8B2BC"
            strokeWidth="2"
            rx="2"
          />
          <text x={a.x} y={a.y + 5} textAnchor="middle" className="map-label-small">
            {a.name.split(' ')[0]}
          </text>
        </g>
      ))}

      {/* Legend */}
      <text x="20" y="560" className="map-legend">
        ● LKP  ⬭ Drift Cone  ▭ Assets
      </text>
    </svg>
  )
}
