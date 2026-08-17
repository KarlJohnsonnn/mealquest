import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../state/AppContext'
import {
  formatDayLabel,
  getSlot,
  recipeById,
  toISODate,
} from '../lib/planner'
import { lunchboxDatePackedTonight } from '../lib/lunchbox'
import { WurfSheet } from '../components/WurfSheet'
import { LunchboxCard } from '../components/LunchboxCard'

export function TodayPage() {
  const {
    ready,
    plan,
    recipes,
    lunchboxes,
    cookLog,
    markCooked,
    markPacked,
    rerollLunchbox,
  } = useApp()
  const today = toISODate(new Date())
  const [wurfOpen, setWurfOpen] = useState(false)

  const evening = getSlot(plan, today, 'abend')
  const lunch = getSlot(plan, today, 'mittag')
  const recipe = recipeById(recipes, evening?.recipeId)
  const cooked = cookLog.some((e) => e.date === today && e.recipeId === recipe?.id)
  const packFor = lunchboxDatePackedTonight(today)
  const box = packFor ? lunchboxes.find((d) => d.date === packFor) : undefined

  if (!ready) {
    return (
      <main className="page">
        <p className="lead">Laden…</p>
      </main>
    )
  }

  return (
    <main className="page fade-in">
      <p className="pill">Heute · {formatDayLabel(today)}</p>
      <h1 className="brand">MealQuest</h1>
      <p className="lead">Kochen, nicht entscheiden.</p>

      <section style={{ marginTop: '1.5rem' }}>
        <h2 style={{ fontSize: '1.15rem', margin: '0 0 0.5rem' }}>Mittag</h2>
        {lunch?.kind === 'reste' && (
          <p>
            <span className="chip">Reste</span> vom gestrigen Abendessen — nichts
            planen.
          </p>
        )}
        {lunch?.kind === 'schnitten' && (
          <p>
            <span className="chip chip-muted">Schnitten</span> (gestern war
            Brotabend).
          </p>
        )}
        {!lunch && <p className="lead">Kein Mittagseintrag.</p>}
      </section>

      <section style={{ marginTop: '1.5rem' }}>
        <h2 style={{ fontSize: '1.15rem', margin: '0 0 0.5rem' }}>Abend</h2>
        {evening?.kind === 'brot' && (
          <div className="banner">
            <strong>Brotabend</strong>
            <p className="lead" style={{ margin: 0 }}>
              Aufstrich &amp; Fertig. Morgen Mittag: Schnitten.
            </p>
          </div>
        )}
        {evening?.kind === 'recipe' && recipe && (
          <div className="banner">
            <strong>{recipe.title}</strong>
            <p className="lead">
              {recipe.minutesTotal} Min · {recipe.effort} · {recipe.comfort}
            </p>
            {recipe.kid.verdict === 'mit_anpassung' && (
              <p className="chip" style={{ marginTop: '0.5rem' }}>
                Schärfe/Salz erst am Tisch
              </p>
            )}
            <ol style={{ paddingLeft: '1.1rem', margin: '0.75rem 0 0' }}>
              {recipe.steps.map((step) => (
                <li key={step} style={{ marginBottom: '0.4rem' }}>
                  {step}
                </li>
              ))}
            </ol>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
              <button
                type="button"
                className={cooked ? 'btn btn-ghost btn-sm' : 'btn btn-primary btn-sm'}
                onClick={() => markCooked(today, recipe.id)}
              >
                {cooked ? 'Gekocht ✓' : 'Gekocht'}
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setWurfOpen(true)}
              >
                Austauschen
              </button>
            </div>
          </div>
        )}
        {evening?.kind === 'recipe' && !recipe && (
          <div className="banner">
            <strong>Noch kein Rezept</strong>
            <p className="lead">Drei Kandidaten — eine Entscheidung.</p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ marginTop: '0.75rem' }}
              onClick={() => setWurfOpen(true)}
            >
              Wurf
            </button>
          </div>
        )}
      </section>

      {box && packFor && (
        <section style={{ marginTop: '1.5rem' }}>
          <h2 style={{ fontSize: '1.15rem', margin: '0 0 0.5rem' }}>
            Brotdose für {formatDayLabel(packFor)}
          </h2>
          <LunchboxCard
            day={box}
            onPack={(packed) => markPacked(packFor, packed)}
            onReroll={() => rerollLunchbox(packFor)}
          />
        </section>
      )}

      <p style={{ marginTop: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
        <Link to="/woche" style={{ color: 'var(--mq-brand)', fontWeight: 600 }}>
          Wochenplan öffnen →
        </Link>
        <Link to="/iphone" style={{ color: 'var(--mq-brand)', fontWeight: 600 }}>
          Am iPhone testen →
        </Link>
      </p>

      {wurfOpen && <WurfSheet date={today} onClose={() => setWurfOpen(false)} />}
    </main>
  )
}
