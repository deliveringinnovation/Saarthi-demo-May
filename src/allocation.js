/**
 * SAARTHI Allocation Doctrine
 * Ranks assets for SAR mission based on constraints + weighted factors
 * All decisions transparent, rationale included
 */

// Survival windows by incident type (hours before critical) — realistic SAR doctrine
// IAMSAR: cold/cyclone water shortens survival; warm tropical water extends it
const SURVIVAL_WINDOWS = {
  small: 4.0,  // 1-5 POB: life raft/PIW — hours in tropical water
  medium: 6.0, // 6-20 POB: small vessel with engine fire — hours before capsize
  large: 8.0,  // 21+ POB: larger vessel — hours before critical
}

function getSurvivalWindow(pob) {
  if (pob <= 5) return SURVIVAL_WINDOWS.small
  if (pob <= 20) return SURVIVAL_WINDOWS.medium
  return SURVIVAL_WINDOWS.large
}

// Asset capability POD baseline (0-1)
const CAPABILITY_POD = {
  destroyer: 0.85,
  frigate: 0.80,
  corvette: 0.75,
  patrol_boat: 0.70,
  aircraft_maritime: 0.75,
  aircraft_helicopter: 0.65,
}

/**
 * CONSTRAINT CHECKS — Hard filters (asset eliminated if fails)
 */

function canReachTarget(asset, incident, scenario) {
  const distance_nm = calculateDistance(
    asset.position_lat,
    asset.position_lon,
    incident.lkp_lat,
    incident.lkp_lon
  )

  const transit_hours = distance_nm / asset.speed_kt
  const min_on_task_hours = 0.5 // Minimum search time

  // Safety margin: endurance must be 0.8x used capacity
  const required_endurance = (transit_hours + min_on_task_hours) / 0.8

  const can_reach = transit_hours < asset.endurance_hours * 0.8
  return {
    distance_nm,
    transit_hours,
    can_reach,
    reason: can_reach
      ? null
      : `Transit ${transit_hours.toFixed(1)}h exceeds endurance (${asset.endurance_hours}h)`,
  }
}

function hasRescueCapacity(asset, incident) {
  if (asset.rescue_capacity === 0) {
    return { can_rescue: false, reason: 'Search-only (no rescue capacity)' }
  }

  const sufficient = asset.rescue_capacity >= incident.pob

  return {
    can_rescue: sufficient,
    reason: sufficient
      ? null
      : `Capacity ${asset.rescue_capacity} < POB ${incident.pob}`,
  }
}

function isOperational(asset) {
  const operational = asset.status === 'ACTIVE'
  return {
    operational,
    reason: operational ? null : `Status: ${asset.status}`,
  }
}

/**
 * POD CALCULATION — Weighted factors
 */

function calculateTransitUrgency(transit_hours, pob) {
  const survival_window = getSurvivalWindow(pob) // Already in hours
  const urgency = 1 - Math.min(transit_hours / survival_window, 1.0)

  return {
    value: urgency,
    label: 'Transit Urgency',
    description: `${(urgency * 100).toFixed(0)}% — Time margin before critical (${survival_window.toFixed(1)}h window)`,
  }
}

function calculateCapabilityPOD(asset) {
  const pod = CAPABILITY_POD[asset.class] || 0.70

  return {
    value: pod,
    label: 'Capability',
    description: `${(pod * 100).toFixed(0)}% — ${asset.class} sensor suite`,
  }
}

function calculateEnduranceMargin(asset, transit_hours) {
  const available_for_search = asset.endurance_hours - transit_hours - 0.5
  const margin = available_for_search / asset.endurance_hours
  const clamped = Math.max(0, Math.min(margin, 1.0))

  return {
    value: clamped,
    label: 'Endurance Margin',
    description: `${(clamped * 100).toFixed(0)}% — ${available_for_search.toFixed(1)}h available for search`,
  }
}

function calculateProximityBonus(distance_nm) {
  const max_range = 500 // Reference distance
  const bonus = 1 - (distance_nm / max_range) * 0.1 // Max 10% bonus
  const clamped = Math.max(0.9, Math.min(bonus, 1.0)) // Keep between 0.9–1.0

  return {
    value: clamped,
    label: 'Proximity',
    description: `${(clamped * 100).toFixed(0)}% — ${distance_nm.toFixed(0)} nm away`,
  }
}

function calculatePOD(asset, incident, reachability) {
  const weights = {
    transit_urgency: 0.35,
    capability: 0.35,
    endurance_margin: 0.2,
    proximity: 0.1,
  }

  const transit_urgency = calculateTransitUrgency(
    reachability.transit_hours,
    incident.pob
  )
  const capability = calculateCapabilityPOD(asset)
  const endurance_margin = calculateEnduranceMargin(asset, reachability.transit_hours)
  const proximity = calculateProximityBonus(reachability.distance_nm)

  const pod =
    transit_urgency.value * weights.transit_urgency +
    capability.value * weights.capability +
    endurance_margin.value * weights.endurance_margin +
    proximity.value * weights.proximity

  return {
    pod: Math.max(0, Math.min(pod, 1.0)),
    factors: {
      transit_urgency,
      capability,
      endurance_margin,
      proximity,
    },
  }
}

/**
 * POC CALCULATION — Simplified (from drift model)
 * In production, this comes from OpenDrift + Bayesian update
 */

function calculatePOC(incident, scenario) {
  // Baseline POC (probability of containment by drift model)
  // Simplified: based on wind uncertainty + leeway model
  const base_poc = 0.92 // Typical for well-defined LKP + good weather
  const wind_factor = 1 - (scenario.environment.wind_speed_kt - 10) / 100 // Higher wind = lower POC
  const poc = base_poc * Math.max(0.7, wind_factor)

  return Math.max(0.5, Math.min(poc, 0.99))
}

/**
 * MAIN ALLOCATION FUNCTION
 */

export function allocateMission(incident, assets, scenario) {
  const poc = calculatePOC(incident, scenario)

  // Step 1: Constraint check
  const allocations = assets
    .map(asset => {
      const reachability = canReachTarget(asset, incident, scenario)
      const capacity = hasRescueCapacity(asset, incident)
      const operational = isOperational(asset)

      const constraints_met =
        reachability.can_reach && capacity.can_rescue && operational.operational

      let allocation = {
        asset,
        constraints: {
          reachability,
          capacity,
          operational,
          constraints_met,
        },
      }

      if (!constraints_met) {
        allocation.status = 'ELIMINATED'
        allocation.reason =
          reachability.reason || capacity.reason || operational.reason
        allocation.pos = 0
        allocation.pod = 0
        return allocation
      }

      // Step 2: Calculate POD
      const pod_calc = calculatePOD(asset, incident, reachability)
      const pos = poc * pod_calc.pod

      allocation.status = 'ELIGIBLE'
      allocation.pod = pod_calc.pod
      allocation.poc = poc
      allocation.pos = pos
      allocation.factors = pod_calc.factors
      allocation.transit_hours = reachability.transit_hours
      allocation.distance_nm = reachability.distance_nm

      return allocation
    })
    .sort((a, b) => b.pos - a.pos) // Rank by POS

  // Step 3: Build rationale and attach to primary
  const primary = allocations[0]
  const alternative = allocations.find((a, i) => i > 0 && a.status === 'ELIGIBLE')

  if (primary && primary.status === 'ELIGIBLE') {
    primary.rationale = buildRationale(primary, alternative, poc)
  }
  if (alternative) {
    alternative.rationale = `Alternative to ${primary?.asset?.name || 'primary'}. Regret: ${(((primary?.pos || 0) - alternative.pos) * 100).toFixed(0)}% lower POS.`
  }

  const rationale =
    primary && primary.status === 'ELIGIBLE'
      ? primary.rationale
      : 'No suitable assets available'

  return {
    poc,
    allocations,
    primary: primary && primary.status === 'ELIGIBLE' ? primary : null,
    alternative: alternative || null,
    rationale,
    confidence:
      primary && primary.pos >= 0.70
        ? 'HIGH'
        : primary && primary.pos >= 0.50
          ? 'MEDIUM'
          : 'LOW',
  }
}

/**
 * RATIONALE GENERATION — Plain English explanation
 */

function buildRationale(primary, alternative, poc) {
  const asset = primary.asset
  const transit = primary.transit_hours.toFixed(1)
  const pod_pct = (primary.pod * 100).toFixed(0)
  const pos = primary.pos.toFixed(2)

  let text = `${asset.name} reaches target in ${transit}h with ${pod_pct}% POD. POS ${pos} (${(poc * 100).toFixed(0)}% POC × ${pod_pct}% POD).`

  if (alternative && alternative.status === 'ELIGIBLE') {
    const alt_transit = alternative.transit_hours.toFixed(1)
    const alt_pod = (alternative.pod * 100).toFixed(0)
    const regret = (primary.pos - alternative.pos).toFixed(3)
    text += ` ${alternative.asset.name} adds ${(parseFloat(alt_transit) - parseFloat(transit)).toFixed(1)}h, POD drops to ${alt_pod}%. Regret: -${regret}.`
  }

  return text
}

/**
 * UTILITY — Distance calculation (simplified great-circle)
 */

function calculateDistance(lat1, lon1, lat2, lon2) {
  // Simplified: 1 degree ≈ 60 nm
  const delta_lat = (lat2 - lat1) * 60
  const delta_lon = (lon2 - lon1) * 60 * Math.cos((lat1 * Math.PI) / 180)
  return Math.sqrt(delta_lat * delta_lat + delta_lon * delta_lon)
}

/**
 * SUPPORTING ASSETS — Helo + UAV assignment
 */

export function assignSupportingAssets(primary_asset, incident) {
  const support = {
    onboard: [],
    nearby: [],
  }

  // Check onboard assets (helo, etc.)
  if (primary_asset.helicopters_onboard > 0) {
    support.onboard.push({
      type: 'Helicopter',
      name: 'SeaKing',
      count: primary_asset.helicopters_onboard,
      readiness_min: 5,
      range_extension_nm: 150,
      capability: 'Detection + rescue hoist',
    })
  }

  // Check nearby assets (other ships, aircraft)
  // In production, this comes from fleet state
  support.nearby.push({
    type: 'Search Aircraft',
    name: 'Dornier 228',
    base: 'Cochin Airbase',
    dispatch_delay_min: 45,
    range_nm: 250,
  })

  return support
}
