import { useMemo, useState } from 'react'
import type { GameApi } from '../hooks/useGame'
import type { MealSlot } from '../types'
import { MEAL_SLOTS, SLOT_LABEL } from '../types'

type Props = {
  game: GameApi
  onBack: () => void
}

export function LogMeal({ game, onBack }: Props) {
  const [slot, setSlot] = useState<MealSlot>('breakfast')
  const [flash, setFlash] = useState<string | null>(null)

  const options = useMemo(
    () => game.foods.filter((f) => f.slot === slot),
    [game.foods, slot],
  )

  function pick(foodId: string) {
    const food = game.foods.find((f) => f.id === foodId)
    if (!food) return
    game.logFood(food, slot)
    setFlash(`+${food.xp} XP · ${food.name}`)
    window.setTimeout(() => setFlash(null), 1600)
  }

  return (
    <section className="log">
      <header className="view-head">
        <button type="button" className="btn ghost compact" onClick={onBack}>
          Back
        </button>
        <h1>Log a meal</h1>
      </header>

      <div className="slot-tabs" role="tablist" aria-label="Meal slot">
        {MEAL_SLOTS.map((s) => (
          <button
            key={s}
            type="button"
            role="tab"
            aria-selected={slot === s}
            className={slot === s ? 'tab active' : 'tab'}
            onClick={() => setSlot(s)}
          >
            {SLOT_LABEL[s]}
          </button>
        ))}
      </div>

      <ul className="food-list">
        {options.map((food) => (
          <li key={food.id}>
            <button type="button" className="food-btn" onClick={() => pick(food.id)}>
              <span className="food-name">{food.name}</span>
              <span className="food-meta">
                {food.tags.join(' · ')} · +{food.xp} XP
              </span>
            </button>
          </li>
        ))}
      </ul>

      {flash ? (
        <p className="flash" role="status">
          {flash}
        </p>
      ) : null}

      {game.todayLogs.length > 0 ? (
        <div className="today-log">
          <h2>Today</h2>
          <ul>
            {game.todayLogs.map((log) => (
              <li key={log.id}>
                <span>{SLOT_LABEL[log.slot]}</span>
                <span>{log.foodName}</span>
                <span>+{log.xp}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  )
}
