import type { Recipe } from '../types'

interface Props {
  recipes: Recipe[]
  onPick: (id: string) => void
  onClose: () => void
}

export function RecipePicker({ recipes, onPick, onClose }: Props) {
  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Rezept wählen"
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
          <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Rezept wählen</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Schließen
          </button>
        </div>
        {recipes.map((r) => (
          <button
            key={r.id}
            type="button"
            className="recipe-option"
            onClick={() => onPick(r.id)}
          >
            <strong>{r.title}</strong>
            <div className="lead" style={{ marginTop: '0.2rem' }}>
              {r.minutesTotal} Min · {r.effort} · {r.origin}
              {r.kid.verdict === 'mit_anpassung' ? ' · Kind: anpassbar' : ''}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
