import {
  COOKED_DINNER_PORTIONS,
  DEFAULT_BREAD_WEEKDAYS,
  type PlanSlot,
  type Recipe,
  type WeekPlan,
} from '../types'

/** Monday (ISO) as YYYY-MM-DD in local time */
export function startOfWeek(date: Date = new Date()): string {
  const d = new Date(date)
  d.setHours(12, 0, 0, 0)
  const day = d.getDay() // 0 Sun … 6 Sat
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return toISODate(d)
}

export function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d, 12, 0, 0, 0)
}

export function addDays(iso: string, days: number): string {
  const d = parseISODate(iso)
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

export function weekdayMon0(iso: string): number {
  const js = parseISODate(iso).getDay()
  return js === 0 ? 6 : js - 1
}

export function formatDayLabel(iso: string): string {
  return parseISODate(iso).toLocaleDateString('de-DE', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

export function formatWeekLabel(weekStart: string): string {
  const end = addDays(weekStart, 6)
  const a = parseISODate(weekStart).toLocaleDateString('de-DE', {
    day: 'numeric',
    month: 'short',
  })
  const b = parseISODate(end).toLocaleDateString('de-DE', {
    day: 'numeric',
    month: 'short',
  })
  return `${a} – ${b}`
}

/**
 * Build empty week: 3 bread dinners on DEFAULT_BREAD_WEEKDAYS,
 * cooked evenings empty (kind recipe without recipeId until chosen),
 * lunches derived from previous evening.
 */
export function createEmptyWeekPlan(
  weekStart: string = startOfWeek(),
  previousSundayKind: 'recipe' | 'brot' = 'brot',
): WeekPlan {
  const slots: PlanSlot[] = []

  for (let i = 0; i < 7; i++) {
    const date = addDays(weekStart, i)
    const dow = weekdayMon0(date)
    const isBread = (DEFAULT_BREAD_WEEKDAYS as readonly number[]).includes(dow)

    slots.push({
      date,
      slot: 'abend',
      kind: isBread ? 'brot' : 'recipe',
      recipeId: undefined,
      locked: isBread,
    })
  }

  const withLunch = deriveParentLunches(slots, previousSundayKind)

  return {
    weekStart,
    slots: withLunch,
    generatedAt: new Date().toISOString(),
  }
}

/** After evening change: recompute all mittag slots for the week. */
export function deriveParentLunches(
  slots: PlanSlot[],
  previousSundayKind: 'recipe' | 'brot' = 'brot',
): PlanSlot[] {
  const evenings = slots
    .filter((s) => s.slot === 'abend')
    .sort((a, b) => a.date.localeCompare(b.date))

  const weekDates = new Set(evenings.map((e) => e.date))
  const lunchByDate = new Map<string, PlanSlot>()

  // Monday lunch from previous Sunday (outside this week)
  if (evenings.length > 0) {
    lunchByDate.set(evenings[0].date, {
      date: evenings[0].date,
      slot: 'mittag',
      kind: previousSundayKind === 'brot' ? 'schnitten' : 'reste',
      autoDerived: true,
    })
  }

  for (const evening of evenings) {
    const nextDate = addDays(evening.date, 1)
    if (!weekDates.has(nextDate)) continue

    const kind: 'reste' | 'schnitten' =
      evening.kind === 'brot' ? 'schnitten' : 'reste'

    lunchByDate.set(nextDate, {
      date: nextDate,
      slot: 'mittag',
      kind,
      autoDerived: true,
    })
  }

  const eveningsOut = slots.filter((s) => s.slot === 'abend')
  return [...eveningsOut, ...lunchByDate.values()].sort(
    (a, b) => a.date.localeCompare(b.date) || a.slot.localeCompare(b.slot),
  )
}

export function setEveningRecipe(
  plan: WeekPlan,
  date: string,
  recipeId: string | undefined,
): WeekPlan {
  const slots = plan.slots.map((s) => {
    if (s.slot !== 'abend' || s.date !== date) return s
    if (s.kind === 'brot' && s.locked) return s
    if (!recipeId) {
      return { ...s, kind: 'recipe' as const, recipeId: undefined }
    }
    return { ...s, kind: 'recipe' as const, recipeId }
  })

  return {
    ...plan,
    slots: deriveParentLunches(slots),
    generatedAt: new Date().toISOString(),
  }
}

export function setEveningBread(plan: WeekPlan, date: string): WeekPlan {
  const slots = plan.slots.map((s) => {
    if (s.slot !== 'abend' || s.date !== date) return s
    return { ...s, kind: 'brot' as const, recipeId: undefined, locked: true }
  })
  return {
    ...plan,
    slots: deriveParentLunches(slots),
    generatedAt: new Date().toISOString(),
  }
}

export function clearEveningRecipe(plan: WeekPlan, date: string): WeekPlan {
  return setEveningRecipe(plan, date, undefined)
}

export function getSlot(
  plan: WeekPlan,
  date: string,
  slot: 'mittag' | 'abend',
): PlanSlot | undefined {
  return plan.slots.find((s) => s.date === date && s.slot === slot)
}

export function scaleFactor(recipe: Recipe): number {
  return COOKED_DINNER_PORTIONS / recipe.servings
}

export function recipeById(
  recipes: Recipe[],
  id: string | undefined,
): Recipe | undefined {
  if (!id) return undefined
  return recipes.find((r) => r.id === id)
}
