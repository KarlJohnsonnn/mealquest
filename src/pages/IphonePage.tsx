import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

function appUrl(): string {
  if (typeof window === 'undefined') return ''
  const base = import.meta.env.BASE_URL || '/'
  return new URL(base, window.location.origin).href
}

function isIos(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  const classic = /iPad|iPhone|iPod/.test(ua)
  const ipadOs = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1
  return classic || ipadOs
}

function isStandalone(): boolean {
  if (typeof window === 'undefined') return false
  const nav = window.navigator as Navigator & { standalone?: boolean }
  return (
    nav.standalone === true ||
    window.matchMedia('(display-mode: standalone)').matches
  )
}

export function IphonePage() {
  const url = useMemo(() => appUrl(), [])
  const [copied, setCopied] = useState(false)
  const ios = isIos()
  const standalone = isStandalone()
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data=${encodeURIComponent(url)}`

  async function copy() {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'MealQuest', url, text: url })
        return
      } catch {
        /* cancelled */
      }
    }
    await copy()
  }

  return (
    <main className="page fade-in">
      <p className="pill">
        <Link to="/" style={{ color: 'inherit' }}>
          ← Heute
        </Link>
      </p>
      <h1 className="brand" style={{ fontSize: '1.6rem' }}>
        Am iPhone testen
      </h1>
      <p className="lead">
        Safari + HTTPS. Nicht Chrome, nicht in-app Browser (WhatsApp/Mail).
      </p>

      {standalone ? (
        <div className="banner" style={{ marginTop: '1rem' }}>
          <strong>Läuft vom Homescreen</strong>
          <p className="lead" style={{ margin: 0 }}>
            IndexedDB bleibt. Flugmodus-Test: App schließen, Flugmodus an, Icon
            tippen.
          </p>
        </div>
      ) : ios ? (
        <div className="banner" style={{ marginTop: '1rem' }}>
          <strong>Jetzt zum Homescreen</strong>
          <ol className="iphone-steps">
            <li>Unten in Safari auf Teilen tippen (Quadrat mit Pfeil).</li>
            <li>
              <strong>Zum Home-Bildschirm</strong> wählen, dann Hinzufügen.
            </li>
            <li>Die App vom Icon öffnen — nicht den Safari-Tab.</li>
          </ol>
        </div>
      ) : (
        <div className="banner" style={{ marginTop: '1rem' }}>
          <strong>Vom Mac/PC aufs iPhone</strong>
          <p className="lead">
            QR in der Kamera scannen, Link in <strong>Safari</strong> öffnen,
            dann teilen → Zum Home-Bildschirm.
          </p>
          <img
            className="qr"
            src={qrSrc}
            width={240}
            height={240}
            alt="QR-Code zur MealQuest-URL"
          />
        </div>
      )}

      <p className="url-box">{url}</p>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => void copy()}>
          {copied ? 'Kopiert' : 'Link kopieren'}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => void share()}>
          Teilen
        </button>
      </div>

      <ul className="iphone-notes">
        <li>Erstbesuch braucht Netz. Danach Flugmodus.</li>
        <li>Privates Surfen löscht den Plan — normales Safari nutzen.</li>
        <li>Nach dem Homescreen-Icon gilt Apples 7-Tage-Löschregel nicht.</li>
      </ul>
    </main>
  )
}
