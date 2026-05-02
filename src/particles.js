/**
 * Monte Carlo drift particle simulation
 * Generates particle cloud showing probable survivor positions
 * Based on Allen-Plourde leeway model (simplified)
 */

const LEEWAY_COEFFICIENTS = {
  fishing_trawler: { downwind: 0.030, crosswind: 0.015 },
  life_raft: { downwind: 0.033, crosswind: 0.020 },
  person_in_water: { downwind: 0.014, crosswind: 0.005 },
  sailing_vessel: { downwind: 0.045, crosswind: 0.025 },
  motor_vessel: { downwind: 0.025, crosswind: 0.010 },
  cargo_vessel: { downwind: 0.022, crosswind: 0.010 },
}

export function generateDriftParticles(incident, environment, n = 200) {
  const { lkp_lat, lkp_lon, vessel_type = 'fishing_trawler' } = incident
  const { wind_speed_kt, wind_direction_deg, current_speed_kt = 1.2, current_direction_deg = 180 } = environment

  const leeway = LEEWAY_COEFFICIENTS[vessel_type] || LEEWAY_COEFFICIENTS.fishing_trawler
  const drift_hours = 2 // Time elapsed since LKP

  const particles = []

  for (let i = 0; i < n; i++) {
    // Box-Muller normal distribution for natural spread
    const u1 = Math.random()
    const u2 = Math.random()
    const gaussian = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)

    // Wind leeway component (downwind drift)
    const leeway_speed_kt = wind_speed_kt * leeway.downwind
    const leeway_variability = 1.0 + gaussian * 0.2 // ±20% spread
    const particle_leeway = leeway_speed_kt * leeway_variability

    // Angular spread (divergence) — ±20° of main drift direction
    const angle_spread_deg = gaussian * 20
    const drift_angle_deg = (wind_direction_deg + 180 + angle_spread_deg) % 360 // drift DOWNwind
    const drift_angle_rad = (drift_angle_deg * Math.PI) / 180

    // Total displacement (nm)
    const leeway_nm = particle_leeway * drift_hours
    const current_nm = current_speed_kt * drift_hours

    // Current displacement
    const current_angle_rad = (current_direction_deg * Math.PI) / 180
    const current_dlon_nm = current_nm * Math.sin(current_angle_rad)
    const current_dlat_nm = current_nm * Math.cos(current_angle_rad)

    // Combined displacement
    const total_dlon_nm = leeway_nm * Math.sin(drift_angle_rad) + current_dlon_nm
    const total_dlat_nm = leeway_nm * Math.cos(drift_angle_rad) + current_dlat_nm

    // Convert nm to degrees (60 nm ≈ 1 degree lat, account for cos(lat) for lon)
    const dlat = total_dlat_nm / 60
    const dlon = total_dlon_nm / (60 * Math.cos((lkp_lat * Math.PI) / 180))

    // Assign weight based on distance from centroid (closer = higher weight)
    const dist = Math.sqrt(dlat * dlat + dlon * dlon)

    particles.push({
      lat: lkp_lat + dlat,
      lon: lkp_lon + dlon,
      weight: Math.max(0.1, 1 - dist * 30), // Normalize weight
    })
  }

  // Calculate centroid (most probable position)
  const centroid_lat = particles.reduce((s, p) => s + p.lat, 0) / particles.length
  const centroid_lon = particles.reduce((s, p) => s + p.lon, 0) / particles.length

  return { particles, centroid: { lat: centroid_lat, lon: centroid_lon } }
}
