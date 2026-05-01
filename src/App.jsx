import React, { useState } from 'react'
import Scene1Opening from './scenes/Scene1Opening'
import Scene2AlertLands from './scenes/Scene2AlertLands'
import Scene3DriftViz from './scenes/Scene3DriftViz'
import Scene4Allocation from './scenes/Scene4Allocation'
import Scene5SortieCard from './scenes/Scene5SortieCard'
import Scene6WhatIf from './scenes/Scene6WhatIf'
import Scene7AuditTrail from './scenes/Scene7AuditTrail'
import Scene8Offline from './scenes/Scene8Offline'
import Scene9Alternatives from './scenes/Scene9Alternatives'
import Scene10Close from './scenes/Scene10Close'

export default function App() {
  const [sceneIndex, setSceneIndex] = useState(0)

  const scenes = [
    { Component: Scene1Opening, title: 'Opening' },
    { Component: Scene2AlertLands, title: 'Alert Lands' },
    { Component: Scene3DriftViz, title: 'Drift Visualization' },
    { Component: Scene4Allocation, title: 'Allocation' },
    { Component: Scene5SortieCard, title: 'Sortie Card' },
    { Component: Scene6WhatIf, title: 'What-If' },
    { Component: Scene7AuditTrail, title: 'Audit Trail' },
    { Component: Scene8Offline, title: 'Offline' },
    { Component: Scene9Alternatives, title: 'Alternatives' },
    { Component: Scene10Close, title: 'Close' }
  ]

  const CurrentScene = scenes[sceneIndex].Component

  return (
    <div className="bridge-ui">
      <div className="scene-container">
        <CurrentScene />
      </div>
      <div className="scene-nav">
        <button
          className="btn btn-secondary"
          onClick={() => setSceneIndex(Math.max(0, sceneIndex - 1))}
          disabled={sceneIndex === 0}
        >
          ← PREVIOUS
        </button>
        <div className="scene-progress">
          Scene {sceneIndex + 1} of {scenes.length}: {scenes[sceneIndex].title}
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setSceneIndex(Math.min(scenes.length - 1, sceneIndex + 1))}
          disabled={sceneIndex === scenes.length - 1}
        >
          NEXT →
        </button>
      </div>
    </div>
  )
}
