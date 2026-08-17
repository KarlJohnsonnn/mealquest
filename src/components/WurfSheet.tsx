import { useMemo, useState } from 'react'
import type { Recipe, WurfFilters } from '../types'
import { useApp } from '../state/AppContext'
import { mulberry32, seedFromIso } from '../lib/lunchbox'
import {
  bumpSkips,
  drawCandidates,
  isPickupDay,
  markNeverAgain,
} from '../lib/wurf'

const VIBES = ['ofen', 'pfanne', 'topf/suppe', 'bowl', 'auflauf', 'roh/salat'] as const
const EFFORTS = ['schnell', 'normal', 'projekt'] as const

interface Props {
  date: string
  onClose: () => void
}

export function WurfSheet({ date, onClose }: Props) {
  const { recipes, ingredients, plan, prefs, cookLog, assignRecipe, setPrefs } =
    useApp()
  const [filters, setFilters] = useState<WurfFilters>({})
  const [salt, setSalt] = useState(0)
  const [showAll, setShowAll] = useState(false)

  const pickup = isPickupDay(date, prefs.pickupWeekdays)

  const candidates = useMemo(() => {
    const effective: WurfFilters = pickup
      ? { ...filters, effort: 'schnell' }
      : filters
    return drawCandidates(3, recipes, {
      date,
      plan,
      ingredients,
      prefs,
      cookLog,
      filters: effective,
      rng: mulberry32(seedFromIso(date, salt)),
    })
  }, [recipes, date, plan, ingredients, prefs, cookLog, filters, pickup, salt])

  function take(id: string) {
    assignRecipe(date, id)
    onClose()
  }

  function reroll() {
    setPrefs(bumpSkips(prefs, candidates.map((c) => c.id)))
    setSalt((s) => s + 1)
  }

  function never(id: string) {
    setPrefs(markNeverAgain(prefs, id))
    setSalt((s) => s + 1)
  }

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Wochen-Wurf"
      onClick={onClose}
    >
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '0.5rem',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Wurf</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Schließen
          </button>
        </div>
        <p className="lead" style={{ marginTop: 0 }}>
          Drei Kandidaten. Nehmen · Neu · Nie wieder.
        </p>
        {pickup && (
          <p className="chip" style={{ margin: '0.5rem 0' }}>
            Abholtag — nur schnell
          </p>
        )}

        <div className="filter-row">
          {EFFORTS.map((e) => (
            <button
              key={e}
              type="button"
              className={`tab${(pickup ? 'schnell' : filters.effort) === e ? ' active' : ''}`}
              disabled={pickup}
              onClick={() =>
                setFilters((f) => ({
                  ...f,
                  effort: f.effort === e ? undefined : e,
                }))
              }
            >
              {e}
            </button>
          ))}
        </div>
        <div className="filter-row">
          {VIBES.map((v) => (
            <button
              key={v}
              type="button"
              className={`tab${filters.vibe === v ? ' active' : ''}`}
              onClick={() =>
                setFilters((f) => ({
                  ...f,
                  vibe: f.vibe === v ? undefined : v,
                }))
              }
            >
              {v}
            </button>
          ))}
        </div>

        {candidates.length === 0 && (
          <p className="lead">Keine Treffer — Filter lockern oder Liste öffnen.</p>
        )}

        {candidates.map((r) => (
          <CandidateCard
            key={r.id}
            recipe={r}
            onTake={() => take(r.id)}
            onNever={() => never(r.id)}
          />
        ))}

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={reroll}>
            Neu würfeln
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setShowAll((v) => !v)}
          >
            {showAll ? 'Liste zu' : 'Alle Rezepte'}
          </button>
        </div>

        {showAll &&
          recipes.map((r) => (
            <button
              key={r.id}
              type="button"
              className="recipe-option"
              onClick={() => take(r.id)}
            >
              <strong>{r.title}</strong>
              <div className="lead">
                {r.minutesTotal} Min · {r.effort}
              </div>
            </button>
          ))}
      </div>
    </div>
  )
}

function CandidateCard({
  recipe,
  onTake,
  onNever,
}: {
  recipe: Recipe
  onTake: () => void
  onNever: () => void
}) {
  return (
    <div className="banner" style={{ marginTop: '0.75rem' }}>
      <strong>{recipe.title}</strong>
      <p className="lead">
        {recipe.minutesTotal} Min · {recipe.effort} · {recipe.origin} · Reste:{' '}
        {recipe.leftoverQuality}
      </p>
      {recipe.kid.verdict === 'mit_anpassung' && (
        <p className="chip" style={{ marginTop: '0.4rem' }}>
          Schärfe/Salz erst am Tisch
        </p>
      )}
      <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.7rem', flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-primary btn-sm" onClick={onTake}>
          Nehmen
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onNever}>
          Nie wieder
        </button>
      </div>
    </div>
  )
}
