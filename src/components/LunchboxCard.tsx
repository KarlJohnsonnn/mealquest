import { kindLabel, lunchboxLabel } from '../lib/lunchbox'
import type { LunchboxDay } from '../types'

interface Props {
  day: LunchboxDay
  heading?: string
  onPack: (packed: boolean) => void
  onReroll: () => void
}

export function LunchboxCard({ day, heading, onPack, onReroll }: Props) {
  return (
    <div className="banner">
      <strong>{heading ?? 'Brotdose packen'}</strong>
      <ul className="lunchbox-list">
        {day.items.map((slot) => (
          <li key={slot.kind}>
            <span className="pill">{kindLabel(slot.kind)}</span>{' '}
            {lunchboxLabel(slot)}
          </li>
        ))}
      </ul>
      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.7rem' }}>
        <button
          type="button"
          className={day.packed ? 'btn btn-ghost btn-sm' : 'btn btn-primary btn-sm'}
          onClick={() => onPack(!day.packed)}
        >
          {day.packed ? 'Gepackt ✓' : 'Gepackt'}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onReroll}>
          Neu würfeln
        </button>
      </div>
    </div>
  )
}
