import type { GameApi } from '../hooks/useGame'

type Props = {
  game: GameApi
  onBack: () => void
}

export function Trail({ game, onBack }: Props) {
  const { state, setName, resetProgress } = game

  return (
    <section className="trail">
      <header className="view-head">
        <button type="button" className="btn ghost compact" onClick={onBack}>
          Back
        </button>
        <h1>Trail</h1>
      </header>

      <div className="trail-stats">
        <div>
          <span className="label">XP</span>
          <strong>{state.xp}</strong>
        </div>
        <div>
          <span className="label">Streak</span>
          <strong>{state.streak} days</strong>
        </div>
        <div>
          <span className="label">Logs</span>
          <strong>{state.logs.length}</strong>
        </div>
      </div>

      <label className="name-field">
        <span>Trail name</span>
        <input
          type="text"
          value={state.name}
          maxLength={24}
          onChange={(e) => setName(e.target.value)}
        />
      </label>

      <p className="panel-sub">
        Progress saves in this browser (`localStorage`). Install the PWA for a
        homescreen icon and offline shell.
      </p>

      <button type="button" className="btn danger" onClick={resetProgress}>
        Reset progress
      </button>
    </section>
  )
}
