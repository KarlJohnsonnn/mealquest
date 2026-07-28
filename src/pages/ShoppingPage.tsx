import { useMemo } from 'react'
import { useApp } from '../state/AppContext'
import { AISLE_LABELS, type Aisle } from '../types'
import { formatShoppingShareText, lineKey } from '../lib/shopping'
import { formatWeekLabel } from '../lib/planner'

export function ShoppingPage() {
  const {
    ready,
    shopping,
    toggleChecked,
    rebuildShopping,
    markShoppingDone,
  } = useApp()

  const grouped = useMemo(() => {
    const map = new Map<Aisle, typeof shopping.main>()
    for (const line of shopping.main) {
      const list = map.get(line.aisle) ?? []
      list.push(line)
      map.set(line.aisle, list)
    }
    return map
  }, [shopping.main])

  async function shareList() {
    const text = formatShoppingShareText(shopping)
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Einkaufsliste MealQuest', text })
        return
      } catch {
        /* user cancelled or share failed → clipboard */
      }
    }
    await navigator.clipboard.writeText(text)
    alert('Liste in die Zwischenablage kopiert.')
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
        Einkauf
      </h1>
      <p className="lead">Woche {formatWeekLabel(shopping.weekStart)}</p>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.5rem',
          margin: '0.9rem 0 1rem',
        }}
      >
        <button type="button" className="btn btn-primary btn-sm" onClick={() => void shareList()}>
          Liste teilen
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={rebuildShopping}>
          Neu berechnen
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={markShoppingDone}>
          Einkauf erledigt
        </button>
      </div>

      {shopping.main.length === 0 && (
        <div className="banner">
          <strong>Noch leer</strong>
          <p className="lead" style={{ margin: 0 }}>
            Im Wochenplan Kochabende mit Rezepten füllen — dann erscheint die Liste.
          </p>
        </div>
      )}

      {[...grouped.entries()].map(([aisle, lines]) => (
        <section key={aisle} style={{ marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '0.8rem', letterSpacing: '0.06em', color: 'var(--mq-muted)' }}>
            {AISLE_LABELS[aisle].toUpperCase()}
          </h2>
          {lines.map((line) => {
            const done = shopping.checked.includes(lineKey(line))
            return (
              <label
                key={line.ingredientId}
                className={`check-row${done ? ' done' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() => toggleChecked(line.ingredientId)}
                />
                <div>
                  <div className="name" style={{ fontWeight: 600 }}>
                    {line.name}{' '}
                    <span style={{ fontWeight: 500, color: 'var(--mq-muted)' }}>
                      {formatQty(line.qty, line.unit)}
                    </span>
                  </div>
                  <div className="lead" style={{ fontSize: '0.8rem' }}>
                    für: {line.fromRecipes.join(', ')}
                  </div>
                </div>
              </label>
            )
          })}
        </section>
      ))}
    </main>
  )
}

function formatQty(qty: number, unit: string): string {
  const n = Number.isInteger(qty) ? String(qty) : qty.toFixed(1)
  if (unit === 'stk') return `${n} Stk`
  return `${n} ${unit}`
}
