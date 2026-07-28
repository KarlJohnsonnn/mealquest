import { NavLink, Outlet } from 'react-router-dom'
import { HomescreenBanner } from './HomescreenBanner'

const links = [
  { to: '/', label: 'Heute', icon: '◉', end: true },
  { to: '/woche', label: 'Woche', icon: '▦' },
  { to: '/einkauf', label: 'Einkauf', icon: '☰' },
  { to: '/rezepte', label: 'Rezepte', icon: '◎' },
]

export function Layout() {
  return (
    <div className="app-shell">
      <HomescreenBanner />
      <Outlet />
      <nav className="nav-bottom" aria-label="Hauptnavigation">
        <div className="nav-bottom-inner">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `nav-link${isActive ? ' active' : ''}`
              }
            >
              <span className="icon" aria-hidden>
                {l.icon}
              </span>
              {l.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
