import { useMemo, useState } from 'react'
import { useApp } from '../state/AppContext'
import {
  addDays,
  formatDayLabel,
  formatWeekLabel,
  getSlot,
  recipeById,
} from '../lib/planner'
import { isPickupDay } from '../lib/wurf'
import { WurfSheet } from '../components/WurfSheet'

const DOW_SHORT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']

export function WeekPage() {
  const {
    ready,
    plan,
    recipes,
    prefs,
    setPrefs,
    clearRecipe,
    makeBread,
    newWeek,
  } = useApp()
  const [pickDate, setPickDate] = useState<string | null>(null)

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(plan.weekStart, i)),
    [plan.weekStart],
  )

  function togglePickup(dow: number) {
    const has = prefs.pickupWeekdays.includes(dow)
    const pickupWeekdays = has
      ? prefs.pickupWeekdays.filter((d) => d !== dow)
      : [...prefs.pickupWeekdays, dow].sort((a, b) => a - b)
    setPrefs({ ...prefs, pickupWeekdays })
  }

  if (!ready) {
    return (
      <main className="page">
        <p className="lead">Laden…</p>
      </main>
    )
  }

  return (
    <main className="page fade-in">
      <h1 className="brand" style={{ fontSize: '1.6rem' }}>
        Wochenplan
      </h1>
      <p className="lead">{formatWeekLabel(plan.weekStart)}</p>
      <div style={{ display: 'flex', gap: '0.5rem', margin: '0.85rem 0 0.5rem' }}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={newWeek}>
          Woche zurücksetzen
        </button>
      </div>

      <p className="lead" style={{ marginBottom: '0.35rem' }}>
        Abholtage (nur schnelle Gerichte)
      </p>
      <div className="filter-row" style={{ marginBottom: '0.75rem' }}>
        {DOW_SHORT.map((label, dow) => (
          <button
            key={label}
            type="button"
            className={`tab${prefs.pickupWeekdays.includes(dow) ? ' active' : ''}`}
            onClick={() => togglePickup(dow)}
          >
            {label}
          </button>
        ))}
      </div>

      {days.map((date) => {
        const evening = getSlot(plan, date, 'abend')
        const lunch = getSlot(plan, date, 'mittag')
        const recipe = recipeById(recipes, evening?.recipeId)
        const pickup = isPickupDay(date, prefs.pickupWeekdays)

        return (
          <div key={date} className="slot-row">
            <div className="slot-day">
              {formatDayLabel(date)}
              {pickup && (
                <div className="pill" style={{ display: 'block' }}>
                  Abhol
                </div>
              )}
            </div>
            <div className="slot-body">
              <div>
                <span className="pill">Mittag · </span>
                {lunch?.kind === 'reste' && <span className="chip">Reste</span>}
                {lunch?.kind === 'schnitten' && (
                  <span className="chip chip-muted">Schnitten</span>
                )}
              </div>
              <div>
                <span className="pill">Abend · </span>
                {evening?.kind === 'brot' && (
                  <span className="chip chip-muted">Brot</span>
                )}
                {evening?.kind === 'recipe' && recipe && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ marginLeft: '0.25rem' }}
                    onClick={() => setPickDate(date)}
                  >
                    {recipe.title}
                  </button>
                )}
                {evening?.kind === 'recipe' && !recipe && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ marginLeft: '0.25rem' }}
                    onClick={() => setPickDate(date)}
                  >
                    Wurf
                  </button>
                )}
              </div>
              {evening?.kind === 'recipe' && (
                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setPickDate(date)}
                  >
                    Ändern
                  </button>
                  {recipe && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => clearRecipe(date)}
                    >
                      Leeren
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => makeBread(date)}
                  >
                    Als Brot
                  </button>
                </div>
              )}
            </div>
          </div>
        )
      })}

      {pickDate && (
        <WurfSheet date={pickDate} onClose={() => setPickDate(null)} />
      )}
    </main>
  )
}
