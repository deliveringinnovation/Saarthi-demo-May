import React, { useMemo } from 'react'

export default function TacticalMapV6({
  incident,
  assets,
  scenario,
  selected_asset_id,
  poc,
}) {
  // Compute drift cone position
  const env = scenario.environment
  const drift_hours = 2
  const drift_distance_nm = env.wind_speed_kt * drift_hours * 0.8

  const drift_angle = (env.wind_direction_deg + 180) % 360

  // SVG viewBox constants
  const width = 800
  const height = 600
  const center_x = width / 2
  const center_y = height / 2
  const scale = 2 // pixels per nm

  // Drift cone
  const cone_x = center_x + Math.cos((drift_angle * Math.PI) / 180) * drift_distance_nm * scale
  const cone_y = center_y + Math.sin((drift_angle * Math.PI) / 180) * drift_distance_nm * scale
  const cone_width = 60 + env.wind_speed_kt * 2
  const cone_height = 100 + env.wind_speed_kt * 3

  // Asset positions (normalized to map)
  const asset_positions = assets.map((a, i) => ({
    ...a,
    x: 150 + i * 140,
    y: 500,
    selected: a.id === selected_asset_id,
  }))

  return (
    <svg
      className="tactical-map-v6"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="grid-v6" width="50" height="50" patternUnits="userSpaceOnUse">
          <path
            d="M 50 0 L 0 0 0 50"
            fill="none"
            stroke="rgba(0, 255, 0, 0.05)"
            strokeWidth="0.5"
          />
        </pattern>
      </defs>

      {/* Background */}
      <rect width={width} height={height} fill="#0a0a0a" />
      <rect width={width} height={height} fill="url(#grid-v6)" />

      {/* Wind barb */}
      <g className="wind-barb">
        <line
          x1={width - 60}
          y1="30"
          x2={width - 60 + Math.cos((env.wind_direction_deg * Math.PI) / 180) * 30}
          y2={30 + Math.sin((env.wind_direction_deg * Math.PI) / 180) * 30}
          stroke="#00ff00"
          strokeWidth="2"
        />
        <text x={width - 80} y="50" className="map-label">
          WIND {env.wind_speed_kt}kt
        </text>
      </g>

      {/* Drift cone (search area) */}
      <ellipse
        cx={cone_x}
        cy={cone_y}
        rx={cone_width}
        ry={cone_height}
        fill="rgba(0, 255, 0, 0.05)"
        stroke="#00ff00"
        strokeWidth="2"
        strokeDasharray="5,5"
      />

      {/* POC label in cone */}
      <text
        x={cone_x}
        y={cone_y}
        textAnchor="middle"
        className="map-label-center"
      >
        SEARCH CONE | POC {(poc * 100).toFixed(0)}%
      </text>

      {/* Last Known Position (LKP) */}
      <circle cx={center_x} cy={center_y} r="12" fill="#00ff00" opacity="0.9" />
      <circle cx={center_x} cy={center_y} r="8" fill="none" stroke="#00ff00" strokeWidth="2" />
      <text x={center_x + 20} y={center_y - 10} className="map-label">
        LKP (1430 hrs)
      </text>

      {/* Asset icons */}
      {asset_positions.map(a => (
        <g
          key={a.id}
          className={`asset-icon ${a.selected ? 'selected' : ''}`}
          opacity={a.selected ? 1 : 0.7}
        >
          {/* Asset symbol */}
          <polygon
            points={`${a.x},${a.y - 12} ${a.x + 10},${a.y + 8} ${a.x - 10},${a.y + 8}`}
            fill={a.selected ? '#ffff00' : '#00ff00'}
            stroke="#00ff00"
            strokeWidth={a.selected ? 2 : 1}
          />

          {/* Asset label */}
          <text
            x={a.x}
            y={a.y + 25}
            textAnchor="middle"
            className="map-label-small"
            fill={a.selected ? '#ffff00' : '#00ff00'}
          >
            {a.name.split(' ')[0]}
          </text>

          {/* Selected indicator */}
          {a.selected && (
            <circle
              cx={a.x}
              cy={a.y}
              r="35"
              fill="none"
              stroke="#ffff00"
              strokeWidth="1"
              strokeDasharray="3,3"
            />
          )}
        </g>
      ))}

      {/* Legend */}
      <g className="map-legend">
        <text x="20" y={height - 20} className="map-label">
          ● LKP  ⬭ SEARCH CONE  ▲ ASSETS
        </text>
      </g>

      {/* Coordinates display */}
      <g className="coordinates">
        <text x="20" y="30" className="map-label">
          LKP: {incident.lkp_lat.toFixed(2)}°N {incident.lkp_lon.toFixed(2)}°E
        </text>
      </g>
    </svg>
  )
}
