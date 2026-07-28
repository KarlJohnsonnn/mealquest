import { useRef } from 'react'
import { useApp } from '../state/AppContext'

export function RecipesPage() {
  const { ready, recipes, exportJson, importJson } = useApp()
  const fileRef = useRef<HTMLInputElement>(null)

  async function onExport() {
    const json = await exportJson()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mealquest-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function onImportFile(file: File) {
    const text = await file.text()
    await importJson(text)
    alert('Backup importiert.')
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
        Rezepte
      </h1>
      <p className="lead">{recipes.length} Gerichte · Phase 1 Seed</p>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.5rem',
          margin: '0.9rem 0 1rem',
        }}
      >
        <button type="button" className="btn btn-primary btn-sm" onClick={() => void onExport()}>
          Backup exportieren
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => fileRef.current?.click()}
        >
          Backup importieren
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void onImportFile(f)
            e.target.value = ''
          }}
        />
      </div>

      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {recipes.map((r) => (
          <li
            key={r.id}
            style={{
              padding: '0.85rem 0',
              borderBottom: '1px solid var(--mq-line)',
            }}
          >
            <strong>{r.title}</strong>
            <div className="lead">
              {r.minutesTotal} Min · {r.effort} · {r.origin} · Reste:{' '}
              {r.leftoverQuality}
            </div>
            <div style={{ marginTop: '0.35rem' }}>
              <span className="chip">{r.kid.verdict}</span>
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}
