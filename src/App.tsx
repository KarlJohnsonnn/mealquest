import { useState } from 'react'
import { Hub } from './components/Hub'
import { LogMeal } from './components/LogMeal'
import { Trail } from './components/Trail'
import { useGame } from './hooks/useGame'
import type { View } from './types'
import './App.css'

function App() {
  const game = useGame()
  const [view, setView] = useState<View>('hub')

  return (
    <div className="app-shell">
      <div className="atmosphere" aria-hidden />
      <main className="app">
        {view === 'hub' ? (
          <Hub
            game={game}
            onLog={() => setView('log')}
            onTrail={() => setView('trail')}
          />
        ) : null}
        {view === 'log' ? <LogMeal game={game} onBack={() => setView('hub')} /> : null}
        {view === 'trail' ? <Trail game={game} onBack={() => setView('hub')} /> : null}
      </main>
    </div>
  )
}

export default App
