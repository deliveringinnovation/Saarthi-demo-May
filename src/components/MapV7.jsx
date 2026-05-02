import React, { useEffect, useRef } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { generateDriftParticles } from '../particles'

export default function MapV7({ incident, assets, scenario, theme }) {
  const mapContainer = useRef(null)
  const mapRef = useRef(null)

  const accent = theme === 'night' ? '#ff3b3b' : '#ffb800'
  const accentDim = theme === 'night' ? 'rgba(255,59,59,0.35)' : 'rgba(255,184,0,0.35)'
  const particleColor = theme === 'night' ? '#ff6b6b' : '#ffd54f'

  useEffect(() => {
    if (mapRef.current) return

    const { lkp_lat, lkp_lon } = incident

    mapRef.current = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          osm: {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap',
          },
        },
        layers: [
          {
            id: 'osm-tiles',
            type: 'raster',
            source: 'osm',
            paint: {
              'raster-saturation': -1,
              'raster-brightness-min': 0.0,
              'raster-brightness-max': 0.22,
              'raster-contrast': 0.3,
            },
          },
        ],
      },
      center: [lkp_lon, lkp_lat],
      zoom: 6.5,
      attributionControl: false,
    })

    mapRef.current.on('load', () => {
      const map = mapRef.current
      const { particles, centroid } = generateDriftParticles(
        incident,
        scenario.environment
      )

      // --- Drift particles ---
      map.addSource('drift-particles', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: particles.map((p) => ({
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [p.lon, p.lat] },
            properties: { weight: p.weight },
          })),
        },
      })

      map.addLayer({
        id: 'drift-halo',
        type: 'circle',
        source: 'drift-particles',
        paint: {
          'circle-radius': 18,
          'circle-color': particleColor,
          'circle-opacity': 0.06,
          'circle-blur': 1,
        },
      })

      map.addLayer({
        id: 'drift-dots',
        type: 'circle',
        source: 'drift-particles',
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['get', 'weight'], 0, 3, 1, 6],
          'circle-color': particleColor,
          'circle-opacity': ['interpolate', ['linear'], ['get', 'weight'], 0, 0.45, 1, 0.92],
        },
      })

      // --- Most probable position (centroid) ---
      map.addSource('centroid', {
        type: 'geojson',
        data: {
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [centroid.lon, centroid.lat] },
          properties: {},
        },
      })

      map.addLayer({
        id: 'centroid-ring-outer',
        type: 'circle',
        source: 'centroid',
        paint: {
          'circle-radius': 28,
          'circle-color': 'transparent',
          'circle-stroke-width': 1.5,
          'circle-stroke-color': accent,
          'circle-stroke-opacity': 0.5,
          'circle-pitch-alignment': 'map',
        },
      })

      map.addLayer({
        id: 'centroid-ring-inner',
        type: 'circle',
        source: 'centroid',
        paint: {
          'circle-radius': 8,
          'circle-color': accent,
          'circle-opacity': 0.9,
          'circle-stroke-width': 2,
          'circle-stroke-color': '#ffffff',
        },
      })

      // --- LKP marker ---
      map.addSource('lkp', {
        type: 'geojson',
        data: {
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [lkp_lon, lkp_lat] },
          properties: {},
        },
      })

      map.addLayer({
        id: 'lkp-cross',
        type: 'circle',
        source: 'lkp',
        paint: {
          'circle-radius': 6,
          'circle-color': '#ffffff',
          'circle-opacity': 0.9,
          'circle-stroke-width': 2,
          'circle-stroke-color': accent,
        },
      })

      // --- Asset markers ---
      map.addSource('assets', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: assets.map((a) => ({
            type: 'Feature',
            geometry: { type: 'Point', coordinates: [a.position_lon, a.position_lat] },
            properties: {
              name: a.name.split(' ').slice(-1)[0],
              type: a.class,
            },
          })),
        },
      })

      map.addLayer({
        id: 'asset-circles',
        type: 'circle',
        source: 'assets',
        paint: {
          'circle-radius': 7,
          'circle-color': accentDim,
          'circle-stroke-width': 2,
          'circle-stroke-color': accent,
        },
      })

      map.addLayer({
        id: 'asset-labels',
        type: 'symbol',
        source: 'assets',
        layout: {
          'text-field': ['get', 'name'],
          'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
          'text-size': 10,
          'text-offset': [0, 1.6],
          'text-anchor': 'top',
        },
        paint: {
          'text-color': accent,
          'text-halo-color': '#0a0a0a',
          'text-halo-width': 1.5,
        },
      })

      // --- Route lines from assets to centroid ---
      map.addSource('routes', {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: assets.slice(0, 2).map((a) => ({
            type: 'Feature',
            geometry: {
              type: 'LineString',
              coordinates: [
                [a.position_lon, a.position_lat],
                [centroid.lon, centroid.lat],
              ],
            },
            properties: {},
          })),
        },
      })

      map.addLayer({
        id: 'route-lines',
        type: 'line',
        source: 'routes',
        paint: {
          'line-color': accent,
          'line-width': 1.5,
          'line-dasharray': [4, 4],
          'line-opacity': 0.5,
        },
      })
    })

    return () => {
      mapRef.current?.remove()
      mapRef.current = null
    }
  }, [])

  // Update colors when theme changes
  useEffect(() => {
    const map = mapRef.current
    if (!map || !map.isStyleLoaded()) return

    const layers = ['drift-dots', 'drift-halo', 'centroid-ring-inner', 'centroid-ring-outer', 'asset-circles', 'asset-labels', 'lkp-cross', 'route-lines']
    layers.forEach((id) => {
      if (!map.getLayer(id)) return
      try {
        if (id === 'drift-dots' || id === 'drift-halo') {
          map.setPaintProperty(id, 'circle-color', particleColor)
        }
        if (id === 'centroid-ring-inner') {
          map.setPaintProperty(id, 'circle-color', accent)
        }
        if (id === 'centroid-ring-outer') {
          map.setPaintProperty(id, 'circle-stroke-color', accent)
        }
        if (id === 'asset-circles') {
          map.setPaintProperty(id, 'circle-stroke-color', accent)
          map.setPaintProperty(id, 'circle-color', accentDim)
        }
        if (id === 'asset-labels') {
          map.setPaintProperty(id, 'text-color', accent)
        }
        if (id === 'lkp-cross') {
          map.setPaintProperty(id, 'circle-stroke-color', accent)
        }
        if (id === 'route-lines') {
          map.setPaintProperty(id, 'line-color', accent)
        }
      } catch (_) {}
    })
  }, [theme])

  return <div ref={mapContainer} className="map-container-v7" />
}
