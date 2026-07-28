import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../state/AppContext'
import {
  formatDayLabel,
  getSlot,
  recipeById,
  toISODate,
} from '../lib/planner'
import { RecipePicker } from '../components/RecipePicker'

export function TodayPage() {
  const { ready, plan, recipes, assignRecipe } = useApp()
  const today = toISODate(new Date())
  const [pickerOpen, setPickerOpen] = useState(false)

  const evening = getSlot(plan, today, 'abend')
  const lunch = getSlot(plan, today, 'mittag')
  const recipe = recipeById(recipes, evening?.recipeId)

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
              {recipe.minutesTotal} Min · {recipe.effort} ·{' '}
              {recipe.comfort}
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
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ marginTop: '0.75rem' }}
              onClick={() => setPickerOpen(true)}
            >
              Austauschen
            </button>
          </div>
        )}
        {evening?.kind === 'recipe' && !recipe && (
          <div className="banner">
            <strong>Noch kein Rezept</strong>
            <p className="lead">Tippe und wähle — drei Entscheidungen reichen.</p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ marginTop: '0.75rem' }}
              onClick={() => setPickerOpen(true)}
            >
              Rezept wählen
            </button>
          </div>
        )}
      </section>

      <p style={{ marginTop: '1.5rem' }}>
        <Link to="/woche" style={{ color: 'var(--mq-brand)', fontWeight: 600 }}>
          Wochenplan öffnen →
        </Link>
      </p>

      {pickerOpen && (
        <RecipePicker
          recipes={recipes}
          onPick={(id) => {
            assignRecipe(today, id)
            setPickerOpen(false)
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </main>
  )
}
