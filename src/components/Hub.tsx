import type { GameApi } from '../hooks/useGame'
import { DAILY_QUEST_SLOTS, SLOT_LABEL } from '../types'

type Props = {
  game: GameApi
  onLog: () => void
  onTrail: () => void
}

export function Hub({ game, onLog, onTrail }: Props) {
  const { state, questDone, questProgress, clearedSlots } = game

  return (
    <section className="hub">
      <div className="hero">
        <p className="brand">MealQuest</p>
        <h1 className="hero-line">
          Eat well.
          <br />
          Keep the streak.
        </h1>
        <p className="hero-sub">
          Phase 1 offline PWA — log real meals, clear the daily quest, grow XP like a
          territory map for your habits.
        </p>
        <div className="cta-row">
          <button type="button" className="btn primary" onClick={onLog}>
            Log a meal
          </button>
          <button type="button" className="btn ghost" onClick={onTrail}>
            Trail
          </button>
        </div>
      </div>

      <div className="status-strip" aria-label="Progress">
        <span>
          <strong>{state.xp}</strong> XP
        </span>
        <span>
          Streak <strong>{state.streak}</strong>
        </span>
        <span>
          Quest <strong>{questProgress}/3</strong>
        </span>
      </div>

      <div className="quest-panel">
        <h2>{questDone ? 'Daily quest clear' : 'Today’s quest'}</h2>
        <p className="panel-sub">
          {questDone
            ? `Nice work, ${state.name}. Breakfast, lunch, and dinner logged.`
            : 'Hit breakfast, lunch, and dinner once each.'}
        </p>
        <ul className="slot-track">
          {DAILY_QUEST_SLOTS.map((slot) => {
            const done = clearedSlots.has(slot)
            return (
              <li key={slot} className={done ? 'done' : ''}>
                <span className="dot" aria-hidden />
                <span>{SLOT_LABEL[slot]}</span>
                <span className="mark">{done ? 'cleared' : 'open'}</span>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
