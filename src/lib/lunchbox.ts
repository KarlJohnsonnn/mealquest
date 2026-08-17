import {
  KITA_WEEKDAYS,
  LUNCHBOX_COOLDOWN_DAYS,
  type LunchboxDay,
  type LunchboxKind,
  type LunchboxSlot,
  type Unit,
} from '../types'
import { addDays, toISODate, weekdayMon0 } from './planner'

export interface LunchboxOption {
  ingredientId: string
  kind: Exclude<LunchboxKind, 'extra'>
  qtyPerDay: number
  unit: Unit
  sugarAdded?: boolean
}

export const BREAD_PER_KITA_DAY = {
  ingredientId: 'vollkornbrot',
  qty: 80,
  unit: 'g' as const,
}

export const LUNCHBOX_OPTIONS: LunchboxOption[] = [
  { ingredientId: 'frischkaese', kind: 'schnitte', qtyPerDay: 30, unit: 'g' },
  { ingredientId: 'schnittkaese', kind: 'schnitte', qtyPerDay: 30, unit: 'g' },
  { ingredientId: 'butter', kind: 'schnitte', qtyPerDay: 15, unit: 'g' },
  { ingredientId: 'hummus', kind: 'schnitte', qtyPerDay: 40, unit: 'g' },
  { ingredientId: 'ei', kind: 'schnitte', qtyPerDay: 1, unit: 'stk' },
  {
    ingredientId: 'marmelade',
    kind: 'schnitte',
    qtyPerDay: 20,
    unit: 'g',
    sugarAdded: true,
  },
  { ingredientId: 'gurke', kind: 'gemuese', qtyPerDay: 0.5, unit: 'stk' },
  { ingredientId: 'karotte', kind: 'gemuese', qtyPerDay: 80, unit: 'g' },
  { ingredientId: 'paprika', kind: 'gemuese', qtyPerDay: 0.5, unit: 'stk' },
  { ingredientId: 'kohlrabi', kind: 'gemuese', qtyPerDay: 0.5, unit: 'stk' },
  { ingredientId: 'cherrytomaten', kind: 'gemuese', qtyPerDay: 80, unit: 'g' },
  { ingredientId: 'apfel', kind: 'obst', qtyPerDay: 1, unit: 'stk' },
  { ingredientId: 'banane', kind: 'obst', qtyPerDay: 1, unit: 'stk' },
  { ingredientId: 'weintrauben', kind: 'obst', qtyPerDay: 120, unit: 'g' },
  { ingredientId: 'birne', kind: 'obst', qtyPerDay: 1, unit: 'stk' },
  { ingredientId: 'mandarine', kind: 'obst', qtyPerDay: 2, unit: 'stk' },
  { ingredientId: 'beeren', kind: 'obst', qtyPerDay: 80, unit: 'g' },
]

const CORE_KINDS: Array<Exclude<LunchboxKind, 'extra'>> = [
  'schnitte',
  'gemuese',
  'obst',
]

export function isKitaDay(iso: string): boolean {
  const dow = weekdayMon0(iso)
  return (KITA_WEEKDAYS as readonly number[]).includes(dow)
}

/** Pack the evening before a Kita day. */
export function packingDateFor(lunchboxDate: string): string {
  return addDays(lunchboxDate, -1)
}

export function lunchboxDatePackedTonight(today: string): string | null {
  const tomorrow = addDays(today, 1)
  return isKitaDay(tomorrow) ? tomorrow : null
}

export function comboKey(day: LunchboxDay): string {
  return CORE_KINDS.map((kind) => {
    const item = day.items.find((i) => i.kind === kind)
    return `${kind}:${item?.ingredientId ?? ''}`
  }).join('|')
}

export function mulberry32(seed: number): () => number {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

export function seedFromIso(iso: string, salt = 0): number {
  let h = salt >>> 0
  for (let i = 0; i < iso.length; i++) {
    h = Math.imul(h ^ iso.charCodeAt(i), 16777619)
  }
  return h >>> 0
}

function optionsFor(kind: Exclude<LunchboxKind, 'extra'>): LunchboxOption[] {
  return LUNCHBOX_OPTIONS.filter((o) => o.kind === kind)
}

function recentIds(
  history: LunchboxDay[],
  kind: Exclude<LunchboxKind, 'extra'>,
  beforeDate: string,
  days: number,
): Set<string> {
  const ids = new Set<string>()
  for (let i = 1; i <= days; i++) {
    const d = addDays(beforeDate, -i)
    const day = history.find((h) => h.date === d)
    const item = day?.items.find((s) => s.kind === kind)
    if (item) ids.add(item.ingredientId)
  }
  return ids
}

function recentCombos(history: LunchboxDay[], beforeDate: string, days: number): Set<string> {
  const keys = new Set<string>()
  for (let i = 1; i <= days; i++) {
    const d = addDays(beforeDate, -i)
    const day = history.find((h) => h.date === d)
    if (day) keys.add(comboKey(day))
  }
  return keys
}

function weekHasSugar(history: LunchboxDay[], weekStart: string): boolean {
  for (let i = 0; i < 7; i++) {
    const date = addDays(weekStart, i)
    const day = history.find((h) => h.date === date)
    if (!day) continue
    if (day.items.some((s) => s.ingredientId === 'marmelade')) return true
  }
  return false
}

function pickFrom(
  kind: Exclude<LunchboxKind, 'extra'>,
  blocked: Set<string>,
  banSugar: boolean,
  rng: () => number,
): LunchboxOption {
  const pool = optionsFor(kind).filter((o) => {
    if (blocked.has(o.ingredientId)) return false
    if (banSugar && o.sugarAdded) return false
    return true
  })
  const use = pool.length > 0 ? pool : optionsFor(kind).filter((o) => !(banSugar && o.sugarAdded))
  const fallback = use.length > 0 ? use : optionsFor(kind)
  return fallback[Math.floor(rng() * fallback.length)]
}

export function rollLunchboxDay(
  date: string,
  history: LunchboxDay[],
  weekStart: string,
  rng: () => number = mulberry32(seedFromIso(date)),
): LunchboxDay {
  const bannedCombos = recentCombos(history, date, LUNCHBOX_COOLDOWN_DAYS)
  const banSugar = weekHasSugar(history, weekStart)

  let chosen: LunchboxSlot[] = []
  for (let attempt = 0; attempt < 12; attempt++) {
    const items: LunchboxSlot[] = CORE_KINDS.map((kind) => {
      const blocked = recentIds(history, kind, date, LUNCHBOX_COOLDOWN_DAYS)
      const opt = pickFrom(kind, blocked, banSugar && kind === 'schnitte', rng)
      return { kind, ingredientId: opt.ingredientId }
    })
    const draft: LunchboxDay = { date, items, packed: false }
    if (!bannedCombos.has(comboKey(draft)) || attempt === 11) {
      chosen = items
      break
    }
  }

  return { date, items: chosen, packed: false }
}

export function generateWeekLunchboxes(
  weekStart: string,
  history: LunchboxDay[] = [],
): LunchboxDay[] {
  const next: LunchboxDay[] = [...history]
  const created: LunchboxDay[] = []

  for (let i = 0; i < 7; i++) {
    const date = addDays(weekStart, i)
    if (!isKitaDay(date)) continue
    const existing = next.find((d) => d.date === date)
    if (existing) {
      created.push(existing)
      continue
    }
    const day = rollLunchboxDay(date, next, weekStart)
    next.push(day)
    created.push(day)
  }
  return created
}

export function rerollLunchboxDay(
  date: string,
  history: LunchboxDay[],
  weekStart: string,
): LunchboxDay[] {
  const without = history.filter((d) => d.date !== date)
  const day = rollLunchboxDay(
    date,
    without,
    weekStart,
    mulberry32(seedFromIso(date, Date.now() % 1_000_000)),
  )
  return [...without, day].sort((a, b) => a.date.localeCompare(b.date))
}

export function setPacked(
  history: LunchboxDay[],
  date: string,
  packed: boolean,
): LunchboxDay[] {
  return history.map((d) => (d.date === date ? { ...d, packed } : d))
}

export function pruneLunchboxes(history: LunchboxDay[], keepAfter: string): LunchboxDay[] {
  return history.filter((d) => d.date >= keepAfter)
}

export function optionByIngredient(
  ingredientId: string,
  kind: Exclude<LunchboxKind, 'extra'>,
): LunchboxOption | undefined {
  return LUNCHBOX_OPTIONS.find((o) => o.ingredientId === ingredientId && o.kind === kind)
}

export function lunchboxLabel(slot: LunchboxSlot): string {
  const names: Record<string, string> = {
    frischkaese: 'Frischkäse',
    schnittkaese: 'Käse',
    butter: 'Butter + Gurke',
    hummus: 'Hummus',
    ei: 'Ei',
    marmelade: 'Marmelade',
    gurke: 'Gurke',
    karotte: 'Karotte',
    paprika: 'Paprika',
    kohlrabi: 'Kohlrabi',
    cherrytomaten: 'Cherrytomaten',
    apfel: 'Apfel',
    banane: 'Banane',
    weintrauben: 'Weintrauben',
    birne: 'Birne',
    mandarine: 'Mandarine',
    beeren: 'Beeren',
    vollkornbrot: 'Vollkornbrot',
  }
  return names[slot.ingredientId] ?? slot.ingredientId
}

export function kindLabel(kind: LunchboxKind): string {
  switch (kind) {
    case 'schnitte':
      return 'Schnitte'
    case 'gemuese':
      return 'Gemüse'
    case 'obst':
      return 'Obst'
    case 'extra':
      return 'Extra'
    default: {
      const _never: never = kind
      return _never
    }
  }
}

export function todayIso(now = new Date()): string {
  return toISODate(now)
}
