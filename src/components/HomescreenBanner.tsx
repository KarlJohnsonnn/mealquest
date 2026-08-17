import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { dismissHomescreen, isHomescreenDismissed } from '../lib/storage'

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

export function HomescreenBanner() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      if (!isIos() || isStandalone()) return
      if (await isHomescreenDismissed()) return
      if (!cancelled) setShow(true)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  if (!show) return null

  return (
    <div className="page" style={{ paddingBottom: 0 }}>
      <div className="banner fade-in">
        <strong>Zum Homescreen legen</strong>
        <p className="lead" style={{ marginTop: 0 }}>
          Teilen → „Zum Home-Bildschirm“. Dann bleiben deine Pläne auch nach
          Wochen Pause erhalten.
        </p>
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              void dismissHomescreen()
              setShow(false)
            }}
          >
            Verstanden
          </button>
          <Link to="/iphone" className="btn btn-ghost btn-sm">
            Anleitung
          </Link>
        </div>
      </div>
    </div>
  )
}
