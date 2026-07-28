import type { GameState } from './types'

const KEY = 'mealquest.v1'

export const defaultState = (): GameState => ({
  xp: 0,
  streak: 0,
  lastActiveDay: null,
  logs: [],
  name: 'Adventurer',
})

export function loadState(): GameState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw) as Partial<GameState>
    return { ...defaultState(), ...parsed, logs: parsed.logs ?? [] }
  } catch {
    return defaultState()
  }
}

export function saveState(state: GameState): void {
  localStorage.setItem(KEY, JSON.stringify(state))
}

/** Local calendar day key YYYY-MM-DD */
export function dayKey(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function yesterdayKey(from = new Date()): string {
  const d = new Date(from)
  d.setDate(d.getDate() - 1)
  return dayKey(d)
}
